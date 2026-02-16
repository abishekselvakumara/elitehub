import React, { useState, useEffect } from 'react';
import { Plus, Search, BookOpen, X, Edit2, Trash2, Tag, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../services/api';
import { format } from 'date-fns';

const Study = () => {
  const [notes, setNotes] = useState([]);
  const [filteredNotes, setFilteredNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [newNote, setNewNote] = useState({ title: '', content: '', subject: '' });
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobilePage, setMobilePage] = useState(1);
  const itemsPerPage = 4;

  useEffect(() => {
    fetchNotes();
  }, []);

  useEffect(() => {
    filterNotes();
  }, [searchTerm, selectedSubject, notes]);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notes');
      setNotes(response.data);
      setFilteredNotes(response.data);
      
      const uniqueSubjects = [...new Set(response.data.map(note => note.subject).filter(Boolean))];
      setSubjects(uniqueSubjects);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterNotes = () => {
    let filtered = notes;
    
    if (searchTerm) {
      filtered = filtered.filter(note => 
        note.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        note.content?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedSubject !== 'all') {
      filtered = filtered.filter(note => note.subject === selectedSubject);
    }
    
    setFilteredNotes(filtered);
    setMobilePage(1);
  };

  const handleSaveNote = async () => {
    if (!newNote.title || !newNote.content) return;

    try {
      if (editingNote) {
        const response = await api.patch(`/notes/${editingNote.id}`, newNote);
        setNotes(notes.map(n => n.id === editingNote.id ? response.data : n));
      } else {
        const response = await api.post('/notes', {
          ...newNote,
          createdAt: new Date().toISOString()
        });
        setNotes([response.data, ...notes]);
        
        if (newNote.subject && !subjects.includes(newNote.subject)) {
          setSubjects([...subjects, newNote.subject]);
        }
      }
      
      setShowAddModal(false);
      setEditingNote(null);
      setNewNote({ title: '', content: '', subject: '' });
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  const handleDeleteNote = async (id) => {
    if (!window.confirm('Delete this note?')) return;
    
    try {
      await api.delete(`/notes/${id}`);
      setNotes(notes.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const handleEditNote = (note) => {
    setEditingNote(note);
    setNewNote({ title: note.title || '', content: note.content || '', subject: note.subject || '' });
    setShowAddModal(true);
  };

  // Pagination for mobile
  const totalPages = Math.ceil(filteredNotes.length / itemsPerPage);
  const paginatedNotes = filteredNotes.slice(
    (mobilePage - 1) * itemsPerPage,
    mobilePage * itemsPerPage
  );

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14 pb-20 md:pb-8">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8 py-4 md:py-8">
        {/* Header - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 md:mb-8">
          <div>
            <h1 className="text-xl md:text-2xl font-semibold text-[#EDEDED]">Study Notes</h1>
            <p className="text-xs md:text-sm text-[#6A6A6A] mt-0.5">Organize your knowledge</p>
          </div>
          <button
            onClick={() => {
              setEditingNote(null);
              setNewNote({ title: '', content: '', subject: '' });
              setShowAddModal(true);
            }}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            <span>New Note</span>
          </button>
        </div>

        {/* Filters - Mobile Optimized */}
        <div className="flex flex-col md:flex-row md:items-center gap-3 mb-4 md:mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-3.5 w-3.5 text-[#6A6A6A]" />
            <input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-sm focus:outline-none focus:border-blue-500"
            />
          </div>
          
          {subjects.length > 0 && (
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full md:w-auto px-3 py-2 bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg text-[#EDEDED] text-sm focus:outline-none focus:border-blue-500"
            >
              <option value="all">All Subjects</option>
              {subjects.map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          )}
        </div>

        {/* Notes Grid - Responsive */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-[#2A2A2A] border-t-blue-500"></div>
          </div>
        ) : (
          <>
            {/* Desktop Grid (md and up) */}
            <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNotes.map((note) => (
                <NoteCard 
                  key={note.id} 
                  note={note} 
                  onEdit={handleEditNote} 
                  onDelete={handleDeleteNote} 
                />
              ))}
            </div>

            {/* Mobile List */}
            <div className="md:hidden space-y-3">
              {paginatedNotes.map((note) => (
                <MobileNoteCard 
                  key={note.id} 
                  note={note} 
                  onEdit={handleEditNote} 
                  onDelete={handleDeleteNote} 
                />
              ))}

              {/* Mobile Pagination */}
              {filteredNotes.length > itemsPerPage && (
                <div className="flex items-center justify-between bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg p-2 mt-4">
                  <button
                    onClick={() => setMobilePage(p => Math.max(1, p - 1))}
                    disabled={mobilePage === 1}
                    className="p-1.5 text-[#6A6A6A] hover:text-[#EDEDED] disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-[#9A9A9A]">
                    {mobilePage} of {totalPages}
                  </span>
                  <button
                    onClick={() => setMobilePage(p => Math.min(totalPages, p + 1))}
                    disabled={mobilePage === totalPages}
                    className="p-1.5 text-[#6A6A6A] hover:text-[#EDEDED] disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}

              {/* Mobile Stats */}
              {filteredNotes.length > 0 && (
                <div className="flex justify-between text-[10px] text-[#6A6A6A] bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg p-2 mt-2">
                  <span>Total: {filteredNotes.length} notes</span>
                  <span>•</span>
                  <span>Subjects: {subjects.length}</span>
                </div>
              )}
            </div>

            {/* Empty State - Mobile & Desktop */}
            {filteredNotes.length === 0 && (
              <div className="bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl p-8 md:p-12 text-center">
                <BookOpen className="h-10 w-10 md:h-12 md:w-12 text-[#2A2A2A] mx-auto mb-3" />
                <p className="text-[#6A6A6A] text-sm">No notes yet. Create your first note!</p>
              </div>
            )}
          </>
        )}

        {/* Add/Edit Modal - Mobile Optimized */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/70 flex items-end md:items-center justify-center z-50 p-0 md:p-4">
            <div className="bg-[#0F0F0F] border-t md:border border-[#2A2A2A] rounded-t-xl md:rounded-xl w-full max-w-2xl animate-slide-up md:animate-none">
              <div className="flex items-center justify-between p-4 border-b border-[#2A2A2A]">
                <h2 className="font-medium text-[#EDEDED] text-sm md:text-base">
                  {editingNote ? 'Edit Note' : 'Create New Note'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingNote(null);
                    setNewNote({ title: '', content: '', subject: '' });
                  }}
                  className="p-1.5 text-[#6A6A6A] hover:text-[#EDEDED] rounded-md hover:bg-[#1A1A1A]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              
              <div className="p-4 space-y-3 max-h-[70vh] overflow-y-auto">
                <input
                  type="text"
                  placeholder="Note title"
                  value={newNote.title}
                  onChange={(e) => setNewNote({...newNote, title: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-sm focus:outline-none focus:border-blue-500"
                />
                
                <input
                  type="text"
                  placeholder="Subject (optional)"
                  value={newNote.subject}
                  onChange={(e) => setNewNote({...newNote, subject: e.target.value})}
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-sm focus:outline-none focus:border-blue-500"
                />
                
                <textarea
                  placeholder="Write your notes here..."
                  value={newNote.content}
                  onChange={(e) => setNewNote({...newNote, content: e.target.value})}
                  rows="6"
                  className="w-full px-3 py-2.5 bg-[#0A0A0A] border border-[#2A2A2A] rounded-lg text-[#EDEDED] placeholder-[#6A6A6A] text-sm focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              
              <div className="flex justify-end space-x-2 p-4 border-t border-[#2A2A2A]">
                <button
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingNote(null);
                    setNewNote({ title: '', content: '', subject: '' });
                  }}
                  className="flex-1 md:flex-none px-4 py-2.5 text-sm text-[#9A9A9A] hover:text-[#EDEDED] rounded-lg hover:bg-[#1A1A1A]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveNote}
                  className="flex-1 md:flex-none px-4 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                  {editingNote ? 'Update' : 'Create'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

// Desktop Note Card Component
const NoteCard = ({ note, onEdit, onDelete }) => (
  <div className="group bg-[#0F0F0F] border border-[#2A2A2A] rounded-xl overflow-hidden hover:border-[#3A3A3A] transition-all">
    <div className="p-5">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-medium text-[#EDEDED] mb-1">{note.title}</h3>
          {note.subject && (
            <div className="flex items-center space-x-1 text-xs text-[#6A6A6A]">
              <Tag className="h-3 w-3" />
              <span>{note.subject}</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(note)}
            className="p-1.5 text-[#6A6A6A] hover:text-blue-500 rounded-md hover:bg-[#1A1A1A]"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => onDelete(note.id)}
            className="p-1.5 text-[#6A6A6A] hover:text-red-500 rounded-md hover:bg-[#1A1A1A]"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
      
      <p className="text-sm text-[#9A9A9A] line-clamp-3 mb-4">
        {note.content}
      </p>
      
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#6A6A6A]">
          {format(new Date(note.createdAt), 'MMM dd, yyyy')}
        </span>
        <BookOpen className="h-3.5 w-3.5 text-[#6A6A6A]" />
      </div>
    </div>
  </div>
);

// Mobile Note Card Component
const MobileNoteCard = ({ note, onEdit, onDelete }) => (
  <div className="bg-[#0F0F0F] border border-[#2A2A2A] rounded-lg p-3">
    <div className="flex items-start justify-between mb-2">
      <div className="flex-1">
        <h3 className="font-medium text-[#EDEDED] text-sm mb-1">{note.title}</h3>
        {note.subject && (
          <div className="flex items-center space-x-1 text-[10px] text-[#6A6A6A]">
            <Tag className="h-2.5 w-2.5" />
            <span>{note.subject}</span>
          </div>
        )}
      </div>
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onEdit(note)}
          className="p-1.5 text-[#6A6A6A] hover:text-blue-500"
        >
          <Edit2 className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onDelete(note.id)}
          className="p-1.5 text-[#6A6A6A] hover:text-red-500"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
    
    <p className="text-xs text-[#9A9A9A] line-clamp-2 mb-2">
      {note.content}
    </p>
    
    <div className="flex items-center justify-between text-[10px] pt-1 border-t border-[#2A2A2A]">
      <span className="text-[#6A6A6A]">
        {format(new Date(note.createdAt), 'MMM dd')}
      </span>
      <BookOpen className="h-3 w-3 text-[#6A6A6A]" />
    </div>
  </div>
);

export default Study;