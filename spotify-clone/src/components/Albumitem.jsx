import React from 'react'
import { useNavigate } from 'react-router-dom'

const Albumitem = ({ image, name, desc, id }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/album/${id}`)} 
      className="min-w-[220px] p-3 rounded cursor-pointer hover:bg-[#ffffff26]"
    >
      <div className="w-[220px] aspect-square overflow-hidden rounded-lg">
        <img 
          className="w-full h-full object-cover" 
          src={image} 
          alt={name} 
        />
      </div>

      <p className="font-bold mt-3 mb-1 text-lg">{name}</p>
      <p className="text-slate-200 text-sm">{desc}</p>
    </div>
  )
}

export default Albumitem
