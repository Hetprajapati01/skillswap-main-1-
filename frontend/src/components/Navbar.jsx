import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Navbar()
{const {user,logout}=useAuth(),navigate=useNavigate();
const leave=()=>{logout();navigate('/');};
return <header className="nav">
    <Link className="brand" to="/"><span className="brand-mark">↗</span> skill<span>swap</span></Link>
    <nav className="nav-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/browse">Explore</NavLink>
    {user&&<><NavLink to="/dashboard">Dashboard</NavLink>
    <NavLink to="/requests">Requests</NavLink>
    <NavLink to="/chat">Messages</NavLink>
    </>}</nav>
    <div className="nav-actions">
        {user?<><Link className="nav-user" to="/profile">{user.name.split(' ')[0]}</Link><button className="button button-quiet button-small" onClick={leave}>Log out</button></>:<><Link className="nav-user" to="/login">Log in</Link><Link className="button button-dark button-small" to="/register">Join free <span>↗</span></Link></>}</div></header>;}
