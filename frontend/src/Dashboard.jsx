import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

export default function Dashboard({ token }) {

  const [notes, setNotes] = useState([]);
  const [current, setCurrent] = useState(null);

  const currentRef = useRef(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);



  /* keep ref synced */

  useEffect(() => {

    currentRef.current = current;

  }, [current]);



  /* load notes */

  useEffect(() => {

    loadNotes();

    socket.on("receive-note", data => {

      if (!currentRef.current) return;

      if (currentRef.current._id !== data.noteId)
        return;

      setCurrent({

        ...currentRef.current,

        title: data.title,

        content: data.content

      });

    });

    return () => socket.off("receive-note");

  }, []);




  async function loadNotes() {

    const res = await axios.get(

      "http://localhost:5000/notes",

      { headers: { authorization: token } }

    );

    setNotes(res.data);

    if (res.data.length)
      openNote(res.data[0]);

  }




  function openNote(note) {

    setCurrent(note);

    socket.emit("join-note", note._id);

  }




  async function createNote() {

    const res = await axios.post(

      "http://localhost:5000/notes",

      {},

      { headers: { authorization: token } }

    );

    setNotes([res.data, ...notes]);

    openNote(res.data);

  }




  /* FIXED SAVE FUNCTION */

  async function saveNote(note) {

    try {

      await axios.put(

        "http://localhost:5000/notes/" + note._id,

        {

          title: note.title,

          content: note.content

        },

        {

          headers: { authorization: token }

        }

      );

      socket.emit("edit-note", {

        noteId: note._id,

        title: note.title,

        content: note.content

      });

    }

    catch (err) {

      console.log("Save failed", err);

    }

  }




  /* INSTANT SAVE HANDLERS */

  function updateTitle(e) {

    const updatedNote = {

      ...currentRef.current,

      title: e.target.value

    };

    setCurrent(updatedNote);

    saveNote(updatedNote);

  }



  function updateContent(e) {

    const updatedNote = {

      ...currentRef.current,

      content: e.target.value

    };

    setCurrent(updatedNote);

    saveNote(updatedNote);

  }




  /* DELETE */

  function confirmDelete(noteId) {

    setNoteToDelete(noteId);

    setShowDeleteModal(true);

  }



  async function deleteNoteConfirmed() {

    await axios.delete(

      "http://localhost:5000/notes/" + noteToDelete,

      { headers: { authorization: token } }

    );

    const filtered =
      notes.filter(n => n._id !== noteToDelete);

    setNotes(filtered);

    setCurrent(filtered[0] || null);

    setShowDeleteModal(false);

  }




  function copyShareLink() {

    const link =
      window.location.origin +
      "/share/" +
      current.shareId;

    navigator.clipboard.writeText(link);

    alert("Share link copied");

  }




  function logout() {

    localStorage.clear();

    window.location.reload();

  }




  return (

<div className="flex h-screen bg-gray-950 text-gray-200">



<div className="w-72 bg-gray-900 flex flex-col">



<div className="p-4 border-b border-gray-800 font-bold">

OneNote

</div>



<button

onClick={createNote}

className="mx-4 mt-4 py-2 bg-blue-600 rounded hover:bg-blue-700"

>

+ New Note

</button>



<div className="flex-1 overflow-y-auto mt-4">

{notes.map(note => (

<div

key={note._id}

className={`

flex justify-between items-center
p-3 cursor-pointer

${current?._id === note._id

? "bg-gray-800"

: "hover:bg-gray-800"

}

`}

>

<div

onClick={() => openNote(note)}

className="flex-1 truncate"

>

{note.title || "Untitled"}

</div>



<button

onClick={() => confirmDelete(note._id)}

className="text-red-400 hover:text-red-600"

>

🗑

</button>

</div>

))}

</div>



<div className="p-4 border-t border-gray-800">

<button

onClick={logout}

className="text-red-400 hover:text-red-600"

>

Logout

</button>

</div>

</div>




<div className="flex-1 flex flex-col">

{current && (

<>

<div className="p-4 border-b border-gray-800 flex justify-between">

<input

value={current.title}

onChange={updateTitle}

className="bg-transparent text-2xl outline-none w-full"

/>



<button

onClick={copyShareLink}

className="bg-green-600 px-4 py-1 rounded hover:bg-green-700"

>

Share

</button>

</div>



<textarea

value={current.content}

onChange={updateContent}

className="flex-1 bg-gray-950 p-6 outline-none resize-none"

/>

</>

)}

</div>




{showDeleteModal && (

<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">

<div className="bg-gray-900 rounded-lg p-6 w-96 shadow-xl">

<h2 className="text-lg font-semibold mb-2">

Delete Note

</h2>

<p className="text-gray-400 mb-6">

This action cannot be undone.

</p>

<div className="flex justify-end gap-3">

<button

onClick={() => setShowDeleteModal(false)}

className="px-4 py-2 bg-gray-700 rounded"

>

Cancel

</button>

<button

onClick={deleteNoteConfirmed}

className="px-4 py-2 bg-red-600 rounded"

>

Delete

</button>

</div>

</div>

</div>

)}

</div>

);

}