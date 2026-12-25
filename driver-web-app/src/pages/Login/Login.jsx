// driver-web-app/src/pages/Login/Login.jsx
import {useState} from "react";
import {Navigate, useNavigate} from "react-router-dom";
import {call, getToken, saveToken} from "../../api";
import "./Login.css"
import Logo from "../../assets/logo.png"
import Blob1 from "../../assets/blob-1.svg"
import Blob2 from "../../assets/blob-2.svg"
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button"
import {Mail, Lock} from "lucide-react";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        const data = await call("/login", {email, password});
        setLoading(false);

        if (data.success) {
            saveToken(data.token);
            navigate("/dashboard", {replace: true});
        } else {
            setError(data.message === "Invalid credentials" ? "Emaili ose fjalëkalimi është i gabuar" : data.message);
        }
    };

    if (getToken()) return <Navigate to="/dashboard" replace/>;

    return (
        <div className="page-background">
            <img
                className="background-decoration blob-2-decoration"
                src={Blob1}
                alt=""
            />

            <img
                className="background-decoration blob-1-decoration"
                src={Blob2}
                alt=""
            />

            <div className="flex flex-col items-center justify-center min-h-screen relative z-10 p-5">
                <img src={Logo} className="h-60"/>
                <form
                    onSubmit={onSubmit}
                    className="w-full mt-10 flex flex-col gap-4"
                >
                    <Input
                        icon={Mail}
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="përdorues@email.com"
                        required
                    />

                    <Input
                        icon={Lock}
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Fjalëkalimi123"
                        required
                    />
                    {error && <p className="text-danger text-sm">{error}</p>}
                    <Button type="submit" disabled={loading} className="w-full relative">
                        Hyr
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default Login