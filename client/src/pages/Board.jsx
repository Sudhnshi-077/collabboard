import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import axios from 'axios'
import CardModal from '../components/CardModal'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

const LABEL_COLORS = [
  { bg: '#DEEBFF', text: '#0052CC' },
  { bg: '#FFEBE6', text: '#BF2600' },
  { bg: '#EAE6FF', text: '#5243AA' },
  { bg: '#FFF0B3', text: '#974F0C' },
  { bg: '#E3FCEF', text: '#00875A' },
]

function getColorForIndex(index) {
  return LABEL_COLORS[index % LABEL_COLORS.length]
}

function Board({ token }) {
  const { boardId } = useParams()
  const navigate = useNavigate()
  const [board, setBoard] = useState(null)
  const [lists, setLists] = useState([])
  const [cardsByList, setCardsByList] = useState({})
  const [newListName, setNewListName] = useState('')
  const [showListForm, setShowListForm] = useState(false)
  const [openCard, setOpenCard ] = useState(null)

  const authHeader = { headers: { Authorization: `Bearer ${token}` } }

  useEffect(() => {
    fetchBoardData()
  }, [boardId])

  const fetchBoardData = async () => {
    try {
      const boardRes = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/boards/${boardId}`,
        authHeader
      )
      setBoard(boardRes.data)

      const listsRes = await axios.get(
        `${import.meta.env.VITE_API_URL}/api/lists/board/${boardId}`,
        authHeader
      )
      setLists(listsRes.data)

      const cardsMap = {}
      for (const list of listsRes.data) {
        const cardsRes = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/cards/list/${list._id}`,
          authHeader
        )
        cardsMap[list._id] = cardsRes.data
      }
      setCardsByList(cardsMap)
    } catch (err) {
      console.error('Failed to fetch board data', err)
    }
  }

  const handleCreateList = async (e) => {
    e.preventDefault()
    if (!newListName.trim()) return
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/lists`,
        { name: newListName, board: boardId, order: lists.length },
        authHeader
      )
      setLists([...lists, res.data])
      setCardsByList({ ...cardsByList, [res.data._id]: [] })
      setNewListName('')
      setShowListForm(false)
    } catch (err) {
      console.error('Failed to create list', err)
    }
  }

  const handleUpdateCardFromModal = (listId, updatedCard ) =>{
    setCardsByList({
        ...cardsByList,
        [listId]: cardsByList[listId].map((c)=>
            c._id === updatedCard._id ? updatedCard : c),
    })
    setOpenCard({ card: updatedCard, listId })
  }

  const handleRenameList = async (listId, newName) => {
    if (!newName.trim()) return
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/lists/${listId}`,
        { name: newName },
        authHeader
      )
      setLists(lists.map((l) => (l._id === listId ? { ...l, name: newName } : l)))
    } catch (err) {
      console.error('Failed to rename list', err)
    }
  }

  const handleDeleteList = async (listId) => {
    if (!window.confirm('Delete this list and all its cards?')) return
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/lists/${listId}`, authHeader)
      setLists(lists.filter((l) => l._id !== listId))
      const updatedCards = { ...cardsByList }
      delete updatedCards[listId]
      setCardsByList(updatedCards)
    } catch (err) {
      console.error('Failed to delete list', err)
    }
  }

  const handleCreateCard = async (listId, title) => {
    if (!title.trim()) return
    try {
      const order = cardsByList[listId]?.length || 0
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/cards`,
        { title, list: listId, order },
        authHeader
      )
      setCardsByList({
        ...cardsByList,
        [listId]: [...(cardsByList[listId] || []), res.data],
      })
    } catch (err) {
      console.error('Failed to create card', err)
    }
  }

  const handleRenameCard = async (listId, cardId, newTitle) => {
    if (!newTitle.trim()) return
    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/cards/${cardId}`,
        { title: newTitle },
        authHeader
      )
      setCardsByList({
        ...cardsByList,
        [listId]: cardsByList[listId].map((c) =>
          c._id === cardId ? { ...c, title: newTitle } : c
        ),
      })
    } catch (err) {
      console.error('Failed to rename card', err)
    }
  }

  const handleDeleteCard = async (listId, cardId) => {
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/cards/${cardId}`, authHeader)
      setCardsByList({
        ...cardsByList,
        [listId]: cardsByList[listId].filter((c) => c._id !== cardId),
      })
    } catch (err) {
      console.error('Failed to delete card', err)
    }
  }

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result
    if (!destination) return
    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) {
      return
    }

    const sourceListId = source.droppableId
    const destListId = destination.droppableId

    const sourceCards = Array.from(cardsByList[sourceListId])
    const [movedCard] = sourceCards.splice(source.index, 1)

    if (sourceListId === destListId) {
      sourceCards.splice(destination.index, 0, movedCard)
      setCardsByList({ ...cardsByList, [sourceListId]: sourceCards })
      sourceCards.forEach((card, index) => {
        axios.put(
          `${import.meta.env.VITE_API_URL}/api/cards/${card._id}`,
          { order: index },
          authHeader
        )
      })
    } else {
      const destCards = Array.from(cardsByList[destListId] || [])
      movedCard.list = destListId
      destCards.splice(destination.index, 0, movedCard)

      setCardsByList({
        ...cardsByList,
        [sourceListId]: sourceCards,
        [destListId]: destCards,
      })

      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/cards/${draggableId}`,
        { list: destListId, order: destination.index },
        authHeader
      )
      sourceCards.forEach((card, index) => {
        axios.put(
          `${import.meta.env.VITE_API_URL}/api/cards/${card._id}`,
          { order: index },
          authHeader
        )
      })
      destCards.forEach((card, index) => {
        if (card._id !== draggableId) {
          axios.put(
            `${import.meta.env.VITE_API_URL}/api/cards/${card._id}`,
            { order: index },
            authHeader
          )
        }
      })
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7]">
      {/* Top bar */}
      <div className="bg-white border-b border-[#DFE1E6] px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="text-[#6B778C] hover:text-[#172B4D] text-sm flex items-center gap-1"
          >
            <span className="text-base">←</span> Boards
          </button>
          <div className="w-px h-5 bg-[#DFE1E6]" />
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#DEEBFF] flex items-center justify-center">
              <span className="text-[#0052CC] font-semibold text-[10px]">
                {board?.name?.[0]?.toUpperCase() || '·'}
              </span>
            </div>
            <span className="text-[#172B4D] font-medium text-sm">
              {board?.name || 'Loading...'}
            </span>
          </div>
        </div>
        <div className="w-7 h-7 rounded-full bg-[#0052CC] flex items-center justify-center">
          <span className="text-white text-xs font-medium">U</span>
        </div>
      </div>

      {/* Board content */}
      <div className="p-6">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-4 overflow-x-auto pb-4 items-start">
            {lists.map((list, listIndex) => (
              <ListColumn
                key={list._id}
                list={list}
                colorIndex={listIndex}
                cards={cardsByList[list._id] || []}
                onCreateCard={handleCreateCard}
                onRenameList={handleRenameList}
                onDeleteList={handleDeleteList}
                onRenameCard={handleRenameCard}
                onDeleteCard={handleDeleteCard}
                onOpenCard={(card)=> setOpenCard({ card, listId: list._id})}
              />
            ))}

            <div className="w-64 shrink-0">
              {showListForm ? (
                <form
                  onSubmit={handleCreateList}
                  className="bg-white border border-[#DFE1E6] rounded-lg p-3 flex flex-col gap-2 shadow-sm"
                >
                  <input
                    autoFocus
                    type="text"
                    placeholder="List name"
                    value={newListName}
                    onChange={(e) => setNewListName(e.target.value)}
                    className="border border-[#DFE1E6] rounded px-2 py-1.5 text-sm outline-none focus:border-[#0052CC]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="bg-[#0052CC] text-white text-xs font-medium rounded px-3 py-1.5 hover:bg-[#0747A6] transition"
                    >
                      Add List
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowListForm(false)}
                      className="text-xs text-[#6B778C] px-2"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  onClick={() => setShowListForm(true)}
                  className="w-full text-left bg-white/60 hover:bg-white border border-dashed border-[#C1C7D0] hover:border-[#0052CC] text-[#42526E] text-sm rounded-lg p-3 transition"
                >
                  + Add another list
                </button>
              )}
            </div>
          </div>
        </DragDropContext>
      </div>
    {openCard && (
        <CardModal
            card={openCard.card}
            listId={openCard.listId}
            token={token}
            onClose={() => setOpenCard(null)}
            onUpdate={handleUpdateCardFromModal}
            onDelete={handleDeleteCard}
        />
    )}
    </div>
  )
}

function ListColumn({
  list,
  colorIndex,
  cards,
  onCreateCard,
  onRenameList,
  onDeleteList,
  onRenameCard,
  onDeleteCard,
  onOpenCard,
}) {
  const [newCardTitle, setNewCardTitle] = useState('')
  const [showCardForm, setShowCardForm] = useState(false)
  const [editingListName, setEditingListName] = useState(false)
  const [listNameDraft, setListNameDraft] = useState(list.name)
  const [editingCardId, setEditingCardId] = useState(null)
  const [cardTitleDraft, setCardTitleDraft] = useState('')

  const accent = getColorForIndex(colorIndex)

  const handleSubmit = (e) => {
    e.preventDefault()
    onCreateCard(list._id, newCardTitle)
    setNewCardTitle('')
    setShowCardForm(false)
  }

  const handleListNameSave = () => {
    if (listNameDraft !== list.name) {
      onRenameList(list._id, listNameDraft)
    }
    setEditingListName(false)
  }

  const startEditingCard = (card) => {
    setEditingCardId(card._id)
    setCardTitleDraft(card.title)
  }

  const saveCardTitle = (cardId) => {
    onRenameCard(list._id, cardId, cardTitleDraft)
    setEditingCardId(null)
  }

  return (
    <div className="w-64 shrink-0 bg-[#EBECF0] rounded-lg p-2.5">
      <div
        className="h-1 rounded-full mb-2.5"
        style={{ backgroundColor: accent.text }}
      />
      <div className="flex items-center justify-between mb-3 px-1 gap-1">
        {editingListName ? (
          <input
            autoFocus
            value={listNameDraft}
            onChange={(e) => setListNameDraft(e.target.value)}
            onBlur={handleListNameSave}
            onKeyDown={(e) => e.key === 'Enter' && handleListNameSave()}
            className="text-xs font-semibold text-[#42526E] bg-white border border-[#0052CC] rounded px-1 py-0.5 outline-none flex-1"
          />
        ) : (
          <span
            onClick={() => setEditingListName(true)}
            className="text-xs font-semibold text-[#42526E] uppercase tracking-wider cursor-pointer hover:text-[#172B4D] flex-1"
          >
            {list.name}
          </span>
        )}
        <span
          className="text-[11px] font-medium rounded-full px-2 py-0.5"
          style={{ backgroundColor: accent.bg, color: accent.text }}
        >
          {cards.length}
        </span>
        <button
          onClick={() => onDeleteList(list._id)}
          className="text-[#8993A4] hover:text-red-600 text-xs px-1 transition"
          title="Delete list"
        >
          ✕
        </button>
      </div>

      <Droppable droppableId={list._id}>
        {(provided) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className="flex flex-col gap-2 mb-2 min-h-[10px]"
          >
            {cards.map((card, index) => (
              <Draggable key={card._id} draggableId={card._id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={`group bg-white border rounded-md p-2.5 text-sm text-[#172B4D] flex items-start justify-between gap-1 transition-shadow break-words ${
                      snapshot.isDragging
                        ? 'border-[#0052CC] shadow-lg'
                        : 'border-[#DFE1E6] shadow-[0_1px_2px_rgba(9,30,66,0.08)] hover:shadow-[0_2px_6px_rgba(9,30,66,0.12)]'
                    }`}
                  >
                    {editingCardId === card._id ? (
                      <input
                        autoFocus
                        value={cardTitleDraft}
                        onChange={(e) => setCardTitleDraft(e.target.value)}
                        onBlur={() => saveCardTitle(card._id)}
                        onKeyDown={(e) => e.key === 'Enter' && saveCardTitle(card._id)}
                        className="border border-[#0052CC] rounded px-1 py-0.5 outline-none flex-1 text-sm"
                      />
                    ) : (
                      <span
                        onClick={() => onOpenCard(card)}
                        className="flex-1 cursor-text leading-snug"
                      >
                        {card.title}
                      </span>
                    )}
                    <button
                      onClick={() => onDeleteCard(list._id, card._id)}
                      className="text-[#8993A4] hover:text-red-600 text-xs opacity-0 group-hover:opacity-100 transition shrink-0"
                      title="Delete card"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {showCardForm ? (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2">
          <input
            autoFocus
            type="text"
            placeholder="Card title"
            value={newCardTitle}
            onChange={(e) => setNewCardTitle(e.target.value)}
            className="border border-[#DFE1E6] rounded px-2 py-1.5 text-sm outline-none focus:border-[#0052CC] bg-white"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-[#0052CC] text-white text-xs font-medium rounded px-3 py-1.5 hover:bg-[#0747A6] transition"
            >
              Add
            </button>
            <button
              type="button"
              onClick={() => setShowCardForm(false)}
              className="text-xs text-[#6B778C] px-2"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setShowCardForm(true)}
          className="text-left text-sm text-[#6B778C] hover:text-[#172B4D] hover:bg-[#DFE1E6] rounded px-2 py-1.5 w-full transition"
        >
          + Add a card
        </button>
      )}
    </div>
  )
}

export default Board