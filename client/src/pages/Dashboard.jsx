import { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

function Dashboard({ token, setToken }) {
  const [boards, setBoards] = useState([])
  const [newBoardName, setNewBoardName] = useState('')
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(true)
  const [editingBoardId, setEditingBoardId] = useState(null)
  const [boardNameDraft, setBoardNameDraft] = useState('')
  const navigate = useNavigate()

  const authHeader = { headers: { Authorization: `Bearer ${token}` } }

  useEffect(() => {
    fetchBoards()
  }, [])

  const fetchBoards = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/boards`, authHeader)
      setBoards(res.data)
    } catch (err) {
      console.error('Failed to fetch boards', err)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateBoard = async (e) => {
    e.preventDefault()
    if (!newBoardName.trim()) return
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/boards`,
        { name: newBoardName },
        authHeader
      )
      setBoards([...boards, res.data])
      setNewBoardName('')
      setShowCreateForm(false)
    } catch (err) {
      console.error('Failed to create board', err)
    }
  }

  const startEditingBoard = (board, e) => {
    e.stopPropagation()
    setEditingBoardId(board._id)
    setBoardNameDraft(board.name)
  }

  const saveBoardName = async (boardId) => {
    if (boardNameDraft.trim()) {
      try {
        // Note: your Board model doesn't have a PUT route yet — see note below
        await axios.put(
          `${import.meta.env.VITE_API_URL}/api/boards/${boardId}`,
          { name: boardNameDraft },
          authHeader
        )
        setBoards(
          boards.map((b) => (b._id === boardId ? { ...b, name: boardNameDraft } : b))
        )
      } catch (err) {
        console.error('Failed to rename board', err)
      }
    }
    setEditingBoardId(null)
  }

  const handleDeleteBoard = async (boardId, e) => {
    e.stopPropagation()
    if (!window.confirm('Delete this board and everything in it?')) return
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/boards/${boardId}`, authHeader)
      setBoards(boards.filter((b) => b._id !== boardId))
    } catch (err) {
      console.error('Failed to delete board', err)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <div className="min-h-screen bg-[#F4F5F7] p-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-[#091E42] text-2xl font-medium">Your Boards</h1>
        <button
          onClick={handleLogout}
          className="text-sm text-[#6B778C] hover:text-[#172B4D]"
        >
          Log out
        </button>
      </div>

      {loading ? (
        <p className="text-[#6B778C]">Loading...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {boards.map((board) => (
            <div
              key={board._id}
              onClick={() => editingBoardId !== board._id && navigate(`/board/${board._id}`)}
              className="group bg-white border border-[#DFE1E6] rounded-lg p-5 h-28 cursor-pointer hover:border-[#0052CC] transition flex flex-col justify-between"
            >
              <div className="flex justify-end">
                <button
                  onClick={(e) => handleDeleteBoard(board._id, e)}
                  className="text-[#6B778C] hover:text-red-600 text-xs opacity-0 group-hover:opacity-100 transition"
                  title="Delete board"
                >
                  ✕
                </button>
              </div>
              {editingBoardId === board._id ? (
                <input
                  autoFocus
                  value={boardNameDraft}
                  onChange={(e) => setBoardNameDraft(e.target.value)}
                  onBlur={() => saveBoardName(board._id)}
                  onKeyDown={(e) => e.key === 'Enter' && saveBoardName(board._id)}
                  onClick={(e) => e.stopPropagation()}
                  className="border border-[#0052CC] rounded px-2 py-1 text-sm outline-none"
                />
              ) : (
                <p
                  onClick={(e) => startEditingBoard(board, e)}
                  className="text-[#172B4D] font-medium"
                >
                  {board.name}
                </p>
              )}
            </div>
          ))}

          {showCreateForm ? (
            <form
              onSubmit={handleCreateBoard}
              className="bg-white border border-[#DFE1E6] rounded-lg p-5 h-28 flex flex-col gap-2"
            >
              <input
                autoFocus
                type="text"
                placeholder="Board name"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                className="border border-[#DFE1E6] rounded px-2 py-1 text-sm outline-none focus:border-[#0052CC]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-[#0052CC] text-white text-xs rounded px-3 py-1 hover:bg-[#0747A6]"
                >
                  Create
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs text-[#6B778C] hover:text-[#172B4D]"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <div
              onClick={() => setShowCreateForm(true)}
              className="border-2 border-dashed border-[#DFE1E6] rounded-lg p-5 h-28 flex items-center justify-center cursor-pointer hover:border-[#0052CC] transition"
            >
              <p className="text-[#6B778C] text-sm">+ Create Board</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default Dashboard