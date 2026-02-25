import React, { useState } from "react";
import axios from "axios";

export default function Register({ goLogin }) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [loading, setLoading] = useState(false);
  const [show, setShow] = useState(false);



  async function register() {

    setError("");
    setSuccess("");
    setLoading(true);

    try {

      const res = await axios.post(
        "http://localhost:5000/register",
        { email, password }
      );

      setSuccess(res.data.message);

      setTimeout(goLogin, 1500);

    }

    catch (err) {

      setError(err.response?.data?.message || "Failed");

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

Create your account

</p>



<label className="text-sm text-gray-400">

Email

</label>

<input

value={email}

onChange={e => setEmail(e.target.value)}

className="w-full p-2 mt-1 mb-4 bg-gray-800 rounded outline-none focus:ring-2 focus:ring-blue-600"

/>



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

type="button"

className="absolute right-2 top-2 text-sm text-gray-400"

>

{show ? "Hide" : "Show"}

</button>

</div>



{error && (

<div className="text-red-500 text-sm mt-3">

{error}

</div>

)}



{success && (

<div className="text-green-500 text-sm mt-3">

{success}

</div>

)}



<button

onClick={register}

disabled={loading}

className="w-full mt-6 bg-blue-600 hover:bg-blue-700 p-2 rounded font-semibold"

>

{loading ? "Creating..." : "Create Account"}

</button>



<p className="text-sm text-gray-400 text-center mt-6">

Already have account?

<button

onClick={goLogin}

className="text-blue-500 ml-2"

>

Login

</button>

</p>



</div>

</div>

);

}