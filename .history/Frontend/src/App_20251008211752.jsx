import { useState } from "react";
import Login from "./Login.jsx";
// giả sử đây là trang chính sau login

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
  };

  return <>{isLoggedIn ? <Dashboard /> : <Login onLogin={handleLogin} />}</>;
}
