import { useState } from 'react'
import axios from 'axios'

function CardModal({ card, listId, token, onClose, onUpdate, onDelete }) {
  const [title, setTitle] = useState(card.title)
  const [description, setDescription] = useState(card.description || '')
  const [checklist, setChecklist] = useState(card.checklist || [])
  const [newChecklistItem, setNewChecklistItem] = useState('')
  const [links, setLinks] = useState(card.links || [])
  const [newLink, setNewLink] = useState('')

  const authHeader = { headers: { Authorization: `Bearer ${token}` } }

  const saveField = async (updates) => {
    try {
      const res = await axios.put(
        `${import.meta.env.VITE_API_URL}/api/cards/${card._id}`,
        updates,
        authHeader
      )
      onUpdate(listId, res.data)
    } catch (err) {
      console.error('Failed to update card', err)
    }
  }

  const handleTitleBlur = () => {
    if (title.trim() && title !== card.title) {
      saveField({ title })
    }
  }

  const handleDescriptionBlur = () => {
    if (description !== card.description) {
      saveField({ description })
    }
  }

  const toggleChecklistItem = (index) => {
    const updated = checklist.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item
    )
    setChecklist(updated)
    saveField({ checklist: updated })
  }

  const addChecklistItem = (e) => {
    e.preventDefault()
    if (!newChecklistItem.trim()) return
    const updated = [...checklist, { text: newChecklistItem, done: false }]
    setChecklist(updated)
    saveField({ checklist: updated })
    setNewChecklistItem('')
  }

  const removeChecklistItem = (index) => {
    const updated = checklist.filter((_, i) => i !== index)
    setChecklist(updated)
    saveField({ checklist: updated })
  }

  const addLink = (e) => {
    e.preventDefault()
    if (!newLink.trim()) return
    const updated = [...links, newLink.trim()]
    setLinks(updated)
    saveField({ links: updated })
    setNewLink('')
  }

  const removeLink = (index) => {
    const updated = links.filter((_, i) => i !== index)
    setLinks(updated)
    saveField({ links: updated })
  }

  const handleDelete = () => {
    if (window.confirm('Delete this card?')) {
      onDelete(listId, card._id)
      onClose()
    }
  }

  const checklistProgress = checklist.length
    ? Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100)
    : 0

  return (
    <div
      className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg w-full max-w-lg max-h-[85vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-[#DFE1E6] flex items-start justify-between gap-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleTitleBlur}
            className="text-lg font-medium text-[#172B4D] outline-none border border-transparent hover:border-[#DFE1E6] focus:border-[#0052CC] rounded px-1 -mx-1 flex-1"
          />
          <button
            onClick={onClose}
            className="text-[#6B778C] hover:text-[#172B4D] text-lg leading-none px-1"
          >
            ✕
          </button>
        </div>

        <div className="p-5 flex flex-col gap-5">
          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-[#42526E] uppercase tracking-wide block mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onBlur={handleDescriptionBlur}
              placeholder="Add a more detailed description..."
              rows={3}
              className="w-full border border-[#DFE1E6] rounded-md px-3 py-2 text-sm text-[#172B4D] outline-none focus:border-[#0052CC] resize-none"
            />
          </div>

          {/* Checklist */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-[#42526E] uppercase tracking-wide">
                Checklist
              </label>
              {checklist.length > 0 && (
                <span className="text-xs text-[#6B778C]">{checklistProgress}%</span>
              )}
            </div>

            {checklist.length > 0 && (
              <div className="w-full h-1.5 bg-[#DFE1E6] rounded-full mb-3 overflow-hidden">
                <div
                  className="h-full bg-[#00875A] transition-all"
                  style={{ width: `${checklistProgress}%` }}
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5 mb-2">
              {checklist.map((item, index) => (
                <div
                  key={index}
                  className="group flex items-center gap-2 px-1 py-1 rounded hover:bg-[#F4F5F7]"
                >
                  <input
                    type="checkbox"
                    checked={item.done}
                    onChange={() => toggleChecklistItem(index)}
                    className="accent-[#0052CC] w-4 h-4 shrink-0"
                  />
                  <span
                    className={`text-sm flex-1 ${
                      item.done ? 'line-through text-[#6B778C]' : 'text-[#172B4D]'
                    }`}
                  >
                    {item.text}
                  </span>
                  <button
                    onClick={() => removeChecklistItem(index)}
                    className="text-[#8993A4] hover:text-red-600 text-xs opacity-0 group-hover:opacity-100 transition"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={addChecklistItem} className="flex gap-2">
              <input
                type="text"
                placeholder="Add an item"
                value={newChecklistItem}
                onChange={(e) => setNewChecklistItem(e.target.value)}
                className="flex-1 border border-[#DFE1E6] rounded-md px-3 py-1.5 text-sm outline-none focus:border-[#0052CC]"
              />
              <button
                type="submit"
                className="bg-[#EBECF0] hover:bg-[#DFE1E6] text-[#42526E] text-xs font-medium rounded-md px-3 py-1.5 transition"
              >
                Add
              </button>
            </form>
          </div>

          {/* Links */}
          <div>
            <label className="text-xs font-semibold text-[#42526E] uppercase tracking-wide block mb-2">
              Links & Attachments
            </label>

            <div className='flex flex-col gap-1.5 mb-2'>
                {links.map((link, index)=>(
                    <div key={index} className='group flex items-center gap-2 px-2 py-1.5 rounded border border-[#DFE1E6] hover:bg-[#F4F5F7]'>
                        <span className='text-[#0052CC] text-xs'>🔗</span>
                        <a href={link} target='_blank' rel='noopener noreferrer' className='text-sm text-[#0052CC] hover:underline flex-1 truncate'>
                            {link}</a>
                        <button onClick={()=> removeLink(index)} className='text-[#8993A4] hover:text-red-600 text-xs opacity-0 group-hover:opacity-100 transition'>
                            ✕</button>
                    </div>
                ))}
            </div>
              

            <form onSubmit={addLink} className="flex gap-2">
              <input
                type="url"
                placeholder="Paste a link (Drive, image, etc.)"
                value={newLink}
                onChange={(e) => setNewLink(e.target.value)}
                className="flex-1 border border-[#DFE1E6] rounded-md px-3 py-1.5 text-sm outline-none focus:border-[#0052CC]"
              />
              <button
                type="submit"
                className="bg-[#EBECF0] hover:bg-[#DFE1E6] text-[#42526E] text-xs font-medium rounded-md px-3 py-1.5 transition"
              >
                Add
              </button>
            </form>
          </div>
        </div>

        <div className="p-5 border-t border-[#DFE1E6] flex justify-end">
          <button
            onClick={handleDelete}
            className="text-red-600 hover:bg-red-50 text-sm font-medium rounded-md px-3 py-1.5 transition"
          >
            Delete card
          </button>
        </div>
      </div>
    </div>
  )
}

export default CardModal