
import React,{useState} from "react";
import Login from "./Login.jsx";
import Register from "./Register.jsx";
import Dashboard from "./Dashboard.jsx";

export default function App(){
const[token,setToken]=useState(localStorage.getItem("token"));
const[reg,setReg]=useState(false);
if(!token)
return reg?
<Register goLogin={()=>setReg(false)}/>
:<Login setToken={setToken} goRegister={()=>setReg(true)}/>
return <Dashboard token={token}/>
}
