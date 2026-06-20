import { Link, useLocation } from "react-router-dom";
import { shortAddr } from "../utils/helpers";
import "./Navbar.css";

export default function Navbar({ account, onConnect, onDisconnect, connecting }) {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="nav-left">
        <Link to="/" className="logo">NFT Lab</Link>
        <div className="nav-links">
          <Link to="/" className={location.pathname === "/" ? "active" : ""}>Discover</Link>
          <Link to="/create" className={location.pathname === "/create" ? "active" : ""}>Create</Link>
          {account && (
            <Link to="/profile" className={location.pathname === "/profile" ? "active" : ""}>My NFTs</Link>
          )}
        </div>
      </div>
      <div className="nav-right">
        {account ? (
          <div className="wallet-info">
            <span className="addr-badge">{shortAddr(account)}</span>
            <button className="btn-disconnect" onClick={onDisconnect}>Disconnect</button>
          </div>
        ) : (
          <button className="btn-connect" onClick={onConnect} disabled={connecting}>
            {connecting ? "Connecting..." : "Connect Mask"}
          </button>
        )}
      </div>
    </nav>
  );
}
