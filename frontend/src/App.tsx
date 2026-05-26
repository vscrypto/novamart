import { useState } from "react";
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { parseEther, formatEther } from "viem";
const ADDR = import.meta.env.VITE_CONTRACT_ADDRESS as `0x${string}`;
const ACCENT = "#f43f5e";
const ABI = [
  { name:"list", type:"function", stateMutability:"nonpayable", inputs:[{name:"title",type:"string"},{name:"desc",type:"string"},{name:"price",type:"uint256"}], outputs:[{type:"uint256"}] },
  { name:"buy", type:"function", stateMutability:"payable", inputs:[{name:"id",type:"uint256"}], outputs:[] },
  { name:"listings", type:"function", stateMutability:"view", inputs:[{name:"id",type:"uint256"}], outputs:[{type:"address"},{type:"string"},{type:"string"},{type:"uint256"},{type:"bool"},{type:"uint256"}] },
  { name:"totalListings", type:"function", stateMutability:"view", inputs:[], outputs:[{type:"uint256"}] },
] as const;
const s: Record<string, React.CSSProperties> = {
  page:{minHeight:"100vh",background:"#080b14",color:"#e2e8f0",fontFamily:"Inter,sans-serif",padding:"24px"},
  header:{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:32},
  title:{fontSize:24,fontWeight:700,color:ACCENT},
  tabs:{display:"flex",gap:8,marginBottom:24},
  tab:(a:boolean)=>({padding:"8px 20px",borderRadius:8,border:"none",cursor:"pointer",background:a?ACCENT:"#1e2533",color:a?"#000":"#94a3b8",fontWeight:600}),
  card:{background:"#111827",borderRadius:12,padding:20,marginBottom:16,border:"1px solid #1e2533"},
  label:{display:"block",fontSize:13,color:"#94a3b8",marginBottom:6},
  input:{width:"100%",background:"#1e2533",border:"1px solid #374151",borderRadius:8,padding:"10px 14px",color:"#e2e8f0",fontSize:14,boxSizing:"border-box" as const,marginBottom:14},
  btn:{background:ACCENT,color:"#000",border:"none",borderRadius:8,padding:"10px 20px",fontWeight:700,cursor:"pointer",fontSize:14},
};
function ListingCard({id}:{id:bigint}){
  const {data}=useReadContract({address:ADDR,abi:ABI,functionName:"listings",args:[id]});
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading}=useWaitForTransactionReceipt({hash});
  if(!data)return null;
  const [,title,desc,price,sold]=data as [string,string,string,bigint,boolean,bigint];
  return(<div style={s.card}>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:6}}>
      <span style={{fontWeight:700}}>🛒 {title}</span>
      <span style={{fontSize:11,padding:"2px 8px",borderRadius:12,background:sold?"#1e2533":ACCENT+"22",color:sold?"#64748b":ACCENT}}>{sold?"Sold":"Available"}</span>
    </div>
    <div style={{fontSize:12,color:"#94a3b8",marginBottom:8}}>{desc}</div>
    <div style={{fontWeight:700,color:ACCENT,marginBottom:10}}>{formatEther(price)} ETH</div>
    {!sold&&<button style={{...s.btn,fontSize:12,padding:"6px 14px",opacity:isPending||isLoading?.6:1}} disabled={isPending||isLoading}
      onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"buy",args:[id],value:price})}>
      {isPending||isLoading?"Buying...":"Buy Now"}
    </button>}
  </div>);
}
export default function App(){
  const {isConnected}=useAccount();
  const [tab,setTab]=useState<"browse"|"sell">("browse");
  const [form,setForm]=useState({title:"",desc:"",price:"0.01"});
  const {data:total}=useReadContract({address:ADDR,abi:ABI,functionName:"totalListings"});
  const {writeContract,data:hash,isPending}=useWriteContract();
  const {isLoading}=useWaitForTransactionReceipt({hash});
  const allIds=total?Array.from({length:Number(total)},(_,i)=>BigInt(i)):[];
  return(<div style={s.page}>
    <div style={s.header}><div><div style={s.title}>🛒 NovaMart</div><div style={{fontSize:13,color:"#64748b"}}>On-chain marketplace • {total?.toString()??0} listings</div></div><ConnectButton/></div>
    {!isConnected?<div style={{textAlign:"center",padding:60,color:"#64748b"}}>Connect wallet to browse or sell</div>:(
    <><div style={s.tabs}>
      <button style={s.tab(tab==="browse")} onClick={()=>setTab("browse")}>Browse</button>
      <button style={s.tab(tab==="sell")} onClick={()=>setTab("sell")}>Sell Item</button>
    </div>
    {tab==="browse"&&<div>{allIds.length?[...allIds].reverse().map(id=><ListingCard key={id.toString()} id={id}/>):<div style={{color:"#64748b",padding:20}}>No listings yet — be the first to sell!</div>}</div>}
    {tab==="sell"&&<div style={s.card}>
      <div style={{fontWeight:700,marginBottom:16}}>List Item for Sale</div>
      <label style={s.label}>Title</label><input style={s.input} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Item name..."/>
      <label style={s.label}>Description</label><input style={s.input} value={form.desc} onChange={e=>setForm({...form,desc:e.target.value})} placeholder="Describe your item..."/>
      <label style={s.label}>Price (ETH)</label><input type="number" style={s.input} value={form.price} onChange={e=>setForm({...form,price:e.target.value})} step="0.001"/>
      <button style={{...s.btn,opacity:isPending||isLoading?.6:1}} disabled={isPending||isLoading} onClick={()=>writeContract({address:ADDR,abi:ABI,functionName:"list",args:[form.title,form.desc,parseEther(form.price||"0")]})}>
        {isPending||isLoading?"Listing...":"List Item 🛒"}
      </button>
    </div>}
    </>)}
  </div>);
}