import { Link } from "react-router-dom"

const PlayingPage = () => {
  return (
    <div>
        <Link to={`games/${1}`} className="">
           Drop the Handkerchief
        </Link>
    </div>
  )
}

export default PlayingPage
