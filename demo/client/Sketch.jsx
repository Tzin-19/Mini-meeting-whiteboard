import { Lightbulb, MessagesSquare, PencilLine } from 'lucide-react'

// Minh họa trang vào phòng. Canvas của phòng luôn lấy nội dung thật từ máy chủ.
export default function Sketch() {
  return (
    <div className="cover-grid relative hidden overflow-hidden md:grid md:place-items-center" aria-hidden>
      <svg viewBox="0 0 420 450" className="w-full max-w-md">
        <defs>
          <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1e3a8a" floodOpacity=".12" />
          </filter>
        </defs>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#2859c5" strokeWidth="3.5">
            <path d="M188 129q72-33 100 15l6 11m-21-8 21 8 3-22"/>
            <path d="M313 264c12 51-63 92-122 74m13-12-13 12 10 14"/>
            <path d="M109 270q-53-64-15-90m-22 5 22-5 2 20"/>
          </g>
          <g transform="rotate(-10 125 116)" filter="url(#shadow)">
            <rect x="67" y="58" width="116" height="116" rx="7" fill="#ffe283"/>
            <Lightbulb x="91" y="82" width="68" height="68" stroke="#914815" strokeWidth="1.6" />
            <path stroke="#914815" strokeWidth="4" d="M87 111h-7m9-20-6-6m42-7v-6m33 19 6-6m-3 26h7"/>
          </g>
          <g transform="rotate(7 292 213)" filter="url(#shadow)">
            <rect x="228" y="163" width="124" height="100" rx="15" fill="#2563eb"/>
            <MessagesSquare x="256" y="181" width="65" height="65" stroke="#fff" strokeWidth="1.6"/>
          </g>
          <g transform="rotate(-6 119 327)" filter="url(#shadow)">
            <rect x="66" y="275" width="108" height="108" rx="9" fill="#99f6df"/>
            <PencilLine x="91" y="297" width="60" height="60" stroke="#0f766e" strokeWidth="1.65"/>
          </g>
          <g stroke="#fff" strokeWidth="3.4" filter="url(#shadow)">
            <path d="m163 159 19 47 6-19 21-6Z" fill="#2563eb"/>
            <path d="m225 309-15-48 20 11 16-11Z" fill="#f97360" transform="rotate(75 225 285)"/>
          </g>
          <path stroke="#6091ff" strokeWidth="4" d="m330 70 3 11 10 3-10 3-3 11-3-11-10-3 10-3ZM46 227h12m-6-6v12m271 111h12m-6-6v12"/>
        </g>
      </svg>
    </div>
  )
}
