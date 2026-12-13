// the road from the logo, drawn behind the glass surfaces
const Road = ({ path }) => {
  return (
    <svg className="road" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d={path} stroke="#ff6a2b" strokeWidth="230" />
      <path d={path} stroke="#ffffff" strokeWidth="150" />
      <path d={path} stroke="#012658" strokeWidth="126" />
      <path d={path} stroke="#ffffff" strokeWidth="6" strokeDasharray="46 38" />
    </svg>
  )
}

export default Road
