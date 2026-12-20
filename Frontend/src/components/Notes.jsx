import '../App.css';
import { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Pin,
  Star,
  Trash2,
  FileText,
  Clock,
  Folder,
  MoreVertical,
  Loader2,
  NotebookPen,
  Bold,
Italic,
Underline as UnderlineIcon,
Heading1,
Heading2,
List,
ListOrdered,
Code,
Quote,
Link as LinkIcon,
} from 'lucide-react';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import axiosClient from '../utils/axiosClient';

function Notes({ onRegisterSave }) {
  const [notes, setNotes] = useState([]);
  const [activeNote, setActiveNote] = useState(null);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [editorContent, setEditorContent] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [saveStatus, setSaveStatus] = useState('saved');
  const editor = useEditor({
  extensions: [
    StarterKit,
    Underline,
    Link.configure({
      openOnClick: true,
      autolink: true,
      defaultProtocol: 'https'
    }),
    Placeholder.configure({
      placeholder: 'Start writing your thoughts...'
    })
  ],
  content: activeNote?.content || '',
  editable: true,
  onUpdate: () => {
  setIsDirty(true);
},
  editorProps: {
    attributes: {
      class: 'prose prose-sm dark:prose-invert max-w-none min-h-[350px] focus:outline-none'
    }
  }
});
useEffect(() => {
  if (editor) {
    editor.commands.setContent(activeNote?.content || '', {
      emitUpdate: false
    });
  }
}, [activeNote?._id, editor]);
  // Fetch Notes
  const fetchNotes = async () => {
    try {
      setLoading(true);

      const { data } = await axiosClient.get('/notes');

      setNotes(data.notes || []);
    } catch (error) {
      console.error('Error fetching notes:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  // Create Note
  const handleCreateNote = async () => {
    try {
      const { data } = await axiosClient.post('/notes', {
        title: 'Untitled Note',
        content: '',
        folder: 'Personal'
      });

      setNotes(prev => [data.note, ...prev]);
      setActiveNote(data.note);
    } catch (error) {
      console.error('Error creating note:', error);
    }
  };

const saveNote = async (noteId, content, title) => {
  try {
    setSaveStatus('saving');

    const { data } = await axiosClient.put(`/notes/${noteId}`, {
      content,
      title
    });

    setNotes(prev =>
      prev.map(note =>
        note._id === noteId ? data.note : note
      )
    );

    setSaveStatus('saved');
    return true;

  } catch (error) {
    console.error('Error saving note:', error);
    setSaveStatus('error');
    return false;
  }
};

const handleSaveNote = async () => {
  if (!activeNote || !isDirty || !editor) return true;

  const success = await saveNote(
    activeNote._id,
    editor.getHTML(),
    activeNote.title
  );

  if (success) {
    setIsDirty(false);
  }
  return success;
};

useEffect(() => {
  onRegisterSave?.(handleSaveNote);

  return () => {
    onRegisterSave?.(null);
  };
}, [onRegisterSave, handleSaveNote]);

  // Delete Note
  const handleDeleteNote = async (noteId) => {
    try {
      await axiosClient.delete(`/notes/${noteId}`);

      setNotes(prev => prev.filter(note => note._id !== noteId));

      if (activeNote?._id === noteId) {
        setActiveNote(null);
      }
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  // Pin / Favourite
  const handleNoteAction = async (noteId, field, value) => {
    try {
      const { data } = await axiosClient.put(`/notes/${noteId}`, {
        [field]: value
      });

      setNotes(prev =>
        prev.map(note =>
          note._id === noteId ? data.note : note
        )
      );

      if (activeNote?._id === noteId) {
        setActiveNote(data.note);
      }
    } catch (error) {
      console.error('Error updating note:', error);
    }
  };

  // Search and filter
  const filteredNotes = notes.filter(note => {
    const matchesSearch =
      note.title?.toLowerCase().includes(search.toLowerCase()) ||
      note.content?.toLowerCase().includes(search.toLowerCase());

    if (activeFilter === 'pinned') {
      return matchesSearch && note.isPinned;
    }

    if (activeFilter === 'favourites') {
      return matchesSearch && note.isFavourite;
    }

    return matchesSearch;
  });

const addLink = () => {
  const url = window.prompt('Enter URL');

  if (url) {
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  }
};

  return (
    <div className="min-h-[calc(100vh-180px)]">

      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">

        <div>
          <p className="text-sm text-base-content/50 mb-1">
            Your personal workspace
          </p>

          <h2 className="text-2xl font-bold">
            Capture your ideas.
            <span className="text-emerald-600"> Organize your thoughts.</span>
          </h2>

          <p className="text-sm text-base-content/60 mt-2">
            Keep your DSA learnings, approaches and important notes in one place.
          </p>
        </div>

        <button
          onClick={handleCreateNote}
          className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none"
        >
          <Plus size={19} />
          New Note
        </button>
      </div>

      {/* STATS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">

        <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <FileText className="text-emerald-600" size={21} />
            <span className="text-xs text-base-content/50">Total</span>
          </div>
          <h3 className="text-2xl font-bold mt-3">{notes.length}</h3>
          <p className="text-xs text-base-content/50 mt-1">All notes</p>
        </div>

        <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <Pin className="text-amber-500" size={21} />
            <span className="text-xs text-base-content/50">Important</span>
          </div>
          <h3 className="text-2xl font-bold mt-3">
            {notes.filter(note => note.isPinned).length}
          </h3>
          <p className="text-xs text-base-content/50 mt-1">Pinned notes</p>
        </div>

        <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <Star className="text-yellow-500" size={21} />
            <span className="text-xs text-base-content/50">Saved</span>
          </div>
          <h3 className="text-2xl font-bold mt-3">
            {notes.filter(note => note.isFavourite).length}
          </h3>
          <p className="text-xs text-base-content/50 mt-1">Favourite notes</p>
        </div>

        {/* <div className="bg-base-100 border border-base-300 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <Folder className="text-blue-500" size={21} />
            <span className="text-xs text-base-content/50">Organized</span>
          </div>
          <h3 className="text-2xl font-bold mt-3">
            {new Set(notes.map(note => note.folder)).size}
          </h3>
          <p className="text-xs text-base-content/50 mt-1">Folders</p>
        </div> */}

      </div>

      {/* NOTES WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-5">

        {/* LEFT PANEL */}
        <div className="bg-base-100 border border-base-300 rounded-2xl p-4">

          <div className="relative mb-4">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40"
            />

            <input
              type="text"
              placeholder="Search your notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="input input-bordered w-full pl-10 input-sm"
            />
          </div>

          {/* FILTERS */}
          <div className="flex flex-wrap gap-2 mb-5">
            {[
              { id: 'all', label: 'All Notes' },
              { id: 'pinned', label: 'Pinned' },
              { id: 'favourites', label: 'Favourites' }
            ].map(filter => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeFilter === filter.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-base-200 hover:bg-base-300'
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-base-content/50">
              Your Notes
            </p>

            <span className="text-xs text-base-content/40">
              {filteredNotes.length}
            </span>
          </div>

          {/* NOTE LIST */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto">

            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="animate-spin text-emerald-600" />
              </div>
            ) : filteredNotes.length === 0 ? (
              <div className="text-center py-12">
                <FileText
                  size={30}
                  className="mx-auto text-base-content/30 mb-3"
                />
                <p className="text-sm font-medium">No notes found</p>
                <p className="text-xs text-base-content/50 mt-1">
                  Create a note to get started.
                </p>
              </div>
            ) : (
              filteredNotes.map(note => (
                <button
                  key={note._id}
                  onClick={async () => {
  if (activeNote?._id === note._id) return;

  if (isDirty && activeNote && editor) {
    const success = await saveNote(
      activeNote._id,
      editor.getHTML(),
      activeNote.title
    );

    if (!success) return;
  }

  setActiveNote(note);
  setIsDirty(false);
}}
                  className={`w-full text-left p-3 rounded-xl border transition ${
                    activeNote?._id === note._id
                      ? 'border-emerald-500 bg-emerald-500/5'
                      : 'border-transparent hover:bg-base-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">

                    <p className="font-semibold text-sm truncate">
                      {note.title}
                    </p>

                    <div className="flex items-center gap-1 shrink-0">
                      {note.isPinned && (
                        <Pin size={13} className="text-amber-500" />
                      )}
                      {note.isFavourite && (
                        <Star size={13} className="text-yellow-500 fill-yellow-500" />
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-base-content/50 line-clamp-2 mt-2">
                    {note.content?.replace(/<[^>]*>/g, '') || 'No content yet...'}
                  </p>

                  <div className="flex items-center gap-1 text-[11px] text-base-content/40 mt-3">
                    <Clock size={12} />
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                </button>
              ))
            )}

          </div>
        </div>

        {/* RIGHT EDITOR PANEL */}
        <div className="bg-base-100 border border-base-300 rounded-2xl min-h-[500px] flex flex-col">

          {activeNote ? (
            <div className="p-5">

              <div className="flex items-center justify-between gap-3 mb-5">

                <div className="flex items-center gap-2">
                  <span className="text-xs text-base-content/50">
                    {activeNote.folder}
                  </span>
                  <span className="text-base-content/30">/</span>
                  <span className="text-xs text-base-content/50">
                    {activeNote.title}
                  </span>
                </div>

                <div className="flex items-center gap-1">

                  <button
                    onClick={() =>
                      handleNoteAction(
                        activeNote._id,
                        'isPinned',
                        !activeNote.isPinned
                      )
                    }
                    className={`btn btn-ghost btn-sm btn-circle ${
                      activeNote.isPinned ? 'text-amber-500' : ''
                    }`}
                    title="Pin note"
                  >
                    <Pin size={17} />
                  </button>

                  <button
                    onClick={() =>
                      handleNoteAction(
                        activeNote._id,
                        'isFavourite',
                        !activeNote.isFavourite
                      )
                    }
                    className={`btn btn-ghost btn-sm btn-circle ${
                      activeNote.isFavourite ? 'text-yellow-500' : ''
                    }`}
                    title="Favourite note"
                  >
                    <Star size={17} />
                  </button>

                  <button
                    onClick={() => handleDeleteNote(activeNote._id)}
                    className="btn btn-ghost btn-sm btn-circle text-error"
                    title="Delete note"
                  >
                    <Trash2 size={17} />
                  </button>

                  <button
  onClick={handleSaveNote}
  disabled={!isDirty || saveStatus === 'saving'}
  className="btn btn-sm bg-emerald-600 hover:bg-emerald-700 text-white border-none"
>
  {saveStatus === 'saving' ? (
    <Loader2 size={15} className="animate-spin" />
  ) : (
    'Save'
  )}
</button>

                </div>
              </div>

            {/* EDITOR TOOLBAR */}
<div className="flex flex-wrap items-center gap-1 p-2 mb-5 rounded-xl border border-base-300 bg-base-200/50">

  <button
    onClick={() => editor.chain().focus().toggleBold().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('bold') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Bold"
  >
    <Bold size={17} />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleItalic().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('italic') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Italic"
  >
    <Italic size={17} />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleUnderline().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('underline') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Underline"
  >
    <UnderlineIcon size={17} />
  </button>

  <div className="w-px h-6 bg-base-300 mx-1" />

  <button
    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('heading', { level: 1 }) ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Heading 1"
  >
    <Heading1 size={17} />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('heading', { level: 2 }) ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Heading 2"
  >
    <Heading2 size={17} />
  </button>

  <div className="w-px h-6 bg-base-300 mx-1" />

  <button
    onClick={() => editor.chain().focus().toggleBulletList().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('bulletList') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Bullet List"
  >
    <List size={17} />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleOrderedList().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('orderedList') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Numbered List"
  >
    <ListOrdered size={17} />
  </button>

  <div className="w-px h-6 bg-base-300 mx-1" />

  <button
    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('codeBlock') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Code Block"
  >
    <Code size={17} />
  </button>

  <button
    onClick={() => editor.chain().focus().toggleBlockquote().run()}
    className={`btn btn-sm btn-ghost ${editor?.isActive('blockquote') ? 'bg-emerald-500/20 text-emerald-600' : ''}`}
    title="Quote"
  >
    <Quote size={17} />
  </button>

  <button
    onClick={addLink}
    className="btn btn-sm btn-ghost"
    title="Add Link"
  >
    <LinkIcon size={17} />
  </button>

</div>

              <input
  type="text"
  value={activeNote.title}
  onChange={(e) => {
    const newTitle = e.target.value;

    setActiveNote(prev => ({
      ...prev,
      title: newTitle
    }));

    setIsDirty(true);
  }}
  placeholder="Untitled Note"
  className="input input-ghost text-2xl font-bold w-full px-0 mb-3 focus:outline-none focus:bg-base-200/40"
/>

              <div className="min-h-[350px] text-base-content cursor-text notes-editor">
  <EditorContent editor={editor} />
</div>

              <p className="text-xs text-base-content/40 mt-8 flex items-center gap-2">
                <Clock size={13} />
                Last updated: {new Date(activeNote.updatedAt).toLocaleString()}
              </p>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
              <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 flex items-center justify-center mb-5">
                <NotebookPen size={35} className="text-emerald-600" />
              </div>

              <h3 className="text-xl font-bold">
                Your thoughts deserve a space.
              </h3>

              <p className="text-sm text-base-content/50 max-w-sm mt-2">
                Select a note to read it or create a new one to start writing.
              </p>

              <button
                onClick={handleCreateNote}
                className="btn bg-emerald-600 hover:bg-emerald-700 text-white border-none mt-5"
              >
                <Plus size={18} />
                Create your first note
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}

export default Notes;