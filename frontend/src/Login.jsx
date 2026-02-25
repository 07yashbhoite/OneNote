import React, { useState } from "react";
import axios from "axios";

export default function Login({ goRegister, setToken }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [show, setShow] = useState(false);



  async function login() {

    setError("");
    setLoading(true);

    try {

      const res = await axios.post(
        "http://localhost:5000/login",
        { email, password }
      );

      localStorage.setItem("token", res.data);

      setToken(res.data);

    }

    catch (err) {

      setError(err.response?.data || "Login failed");

    }

    setLoading(false);

  }



  return (

<div className="min-h-screen flex items-center justify-center bg-gray-950">


<div className="bg-gray-900 p-8 rounded-xl shadow-xl w-96">


<h1 className="text-3xl font-bold text-center mb-6">

OneNote

</h1>


<p className="text-gray-400 text-center mb-6">

Sign in to your account

</p>



{/* EMAIL */}

<label className="text-sm text-gray-400">

Email

</label>

<input

type="email"

value={email}

onChange={e => setEmail(e.target.value)}

className="w-full p-2 mt-1 mb-4 bg-gray-800 rounded outline-none focus:ring-2 focus:ring-blue-600"

/>



{/* PASSWORD */}

<label className="text-sm text-gray-400">

Password

</label>

<div className="relative">

<input

type={show ? "text" : "password"}

value={password}

onChange={e => setPassword(e.target.value)}

className="w-full p-2 mt-1 bg-gray-800 rounded outline-none focus:ring-2 focus:ring-blue-600"

/>

<button

onClick={() => setShow(!show)}

className="absolute right-2 top-2 text-sm text-gray-400"

type="button"

>

{show ? "Hide" : "Show"}

</button>

</div>



{/* ERROR */}

{error && (

<div className="text-red-500 text-sm mt-3">

{error}

</div>

)}



{/* BUTTON */}

<button

onClick={login}

disabled={loading}

className="w-full mt-6 bg-blue-600 hover:bg-blue-700 p-2 rounded font-semibold"

>

{loading ? "Signing in..." : "Sign In"}

</button>



{/* REGISTER */}

<p className="text-sm text-gray-400 text-center mt-6">

Don't have an account?

<button

onClick={goRegister}

className="text-blue-500 ml-2"

>

Register

</button>

</p>



</div>

</div>

);

}