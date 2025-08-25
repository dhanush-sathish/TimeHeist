import { create } from "zustand";
import API from "../lib/api";

export const useAuth = create((set)=>({
  user: null,
  token: localStorage.getItem("th_token") || null,


  async hydrate(){
    const t = localStorage.getItem("th_token");
    if(!t) return;
    try{
      const { data } = await API.get("/api/auth/me");
      set({ user:data, token:t });
    }catch{ localStorage.removeItem("th_token"); }
  },


  async register(name,email,password){
    const { data } = await API.post("/api/auth/register",{ name,email,password });
    localStorage.setItem("th_token", data.token);
    set({ user:data.user, token:data.token });
  },
  async login(email,password){
    const { data } = await API.post("/api/auth/login",{ email,password });
    localStorage.setItem("th_token", data.token);
    set({ user:data.user, token:data.token });
  },
  logout(){ localStorage.removeItem("th_token"); set({ user:null, token:null }); }
}));
