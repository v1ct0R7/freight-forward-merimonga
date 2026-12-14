// client/src/pages/Login/Login.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import "./Login.css";
import Logo from "../../assets/logo.png";
import Road from "../../components/Road";
import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import { backendUrl } from "../../config";

const ROAD = "M -80 940 C 420 900 1010 800 1080 520 C 1140 270 860 130 520 110 C 300 97 60 20 -160 -110";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const { data } = await axios.post(`${backendUrl}/api/worker/login`, { email, password });

            if (data.success) {
                localStorage.setItem("workerToken", data.token);
                navigate("/worker-dashboard", { replace: true });
            } else if (data.message === "Invalid credentials") {
                setError("Emaili ose fjalëkalimi nuk është i saktë.");
            } else {
                setError("Hyrja nuk u krye. Provo përsëri pas pak.");
            }
        } catch {
            setError("Serveri nuk po përgjigjet. Kontrollo lidhjen dhe provo përsëri.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="road-page flex items-center justify-center p-5">
            <Road path={ROAD} />

            <div className="glass-card w-full max-w-md px-6 py-8 sm:px-10">
                <img src={Logo} alt="Dërgesa" className="mx-auto h-40 sm:h-48" />

                <form onSubmit={onSubmitHandler} className="mt-6 flex flex-col gap-5">
                    <Input
                        id="email"
                        label="Email"
                        icon={Mail}
                        type="email"
                        autoComplete="username"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="përdorues@email.com"
                        required
                    />

                    <Input
                        id="password"
                        label="Fjalëkalimi"
                        icon={Lock}
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    >
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Fshih fjalëkalimin" : "Shfaq fjalëkalimin"}
                            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg text-dark-blue focus-visible:outline-2 focus-visible:outline-dark-blue"
                        >
                            {showPassword ? <EyeOff size={22} /> : <Eye size={22} />}
                        </button>
                    </Input>

                    {error && (
                        <p role="alert" className="rounded-xl bg-white/85 px-4 py-3 font-medium text-danger">
                            {error}
                        </p>
                    )}

                    <Button type="submit" disabled={loading} className="mt-1 w-full">
                        {loading ? "Duke hyrë…" : "Hyr"}
                    </Button>
                </form>
            </div>
        </main>
    );
};

export default Login;
