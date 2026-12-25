// driver-web-app/src/pages/Dashboard/Dashboard.jsx
import {useCallback, useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import {LogOut, MapPin, Phone} from "lucide-react";
import {call, removeToken} from "../../api";
import Button from "../../components/ui/Button";

// pick up or drop off: the address, the person there and a link that opens the map
const Stop = ({title, stop}) => {
    if (!stop) return <p className="text-muted text-sm">{title}: pa adresë</p>;

    const address = [stop.street, stop.postalCode, stop.city, stop.country].filter(Boolean).join(", ");
    return (
        <div>
            <p className="text-muted text-sm">{title}</p>
            <p className="font-semibold text-dark-blue">{address}</p>
            <p className="text-sm">{[stop.company, stop.contact].filter(Boolean).join(", ")}</p>
            <div className="mt-1 flex gap-4 text-sm text-primary">
                <a
                    className="flex items-center gap-1"
                    href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`}
                    target="_blank"
                    rel="noreferrer"
                >
                    <MapPin size={16}/> Hap hartën
                </a>
                {stop.phone && (
                    <a className="flex items-center gap-1" href={`tel:${stop.phone}`}>
                        <Phone size={16}/> {stop.phone}
                    </a>
                )}
            </div>
        </div>
    );
};

const Dashboard = () => {
    const [jobs, setJobs] = useState(null);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState(null);
    const navigate = useNavigate();

    const logout = useCallback(() => {
        removeToken();
        navigate("/", {replace: true});
    }, [navigate]);

    const load = useCallback(async () => {
        const data = await call("/jobs");
        if (data.success) setJobs(data.jobs);
        else if (data.message === "Not authorized") logout();
        else setError(data.message);
        return data.jobs;
    }, [logout]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the state is set after the server answers
        load();
    }, [load]);

    // "/pick-up" or "/deliver"
    const update = async (path, orderId) => {
        setBusyId(orderId);
        setError("");
        const data = await call(path, {orderId});
        const nextJobs = await load();
        setBusyId(null);

        if (!data.success) setError(data.message);
        // everything is delivered: show the green screen
        else if (path === "/deliver" && nextJobs?.length === 0) navigate("/done");
    };

    return (
        <div className="mx-auto min-h-screen max-w-xl p-5">
            <header className="mb-5 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-dark-blue">Dërgesat e mia</h1>
                <button type="button" onClick={logout} className="flex items-center gap-1 text-muted">
                    <LogOut size={18}/> Dil
                </button>
            </header>

            {error && <p className="text-danger mb-4 text-sm">{error}</p>}
            {!jobs && !error && <p className="text-muted">Duke u ngarkuar...</p>}
            {jobs?.length === 0 && <p className="text-muted">Nuk ke dërgesa për momentin.</p>}

            {jobs?.map((job) => (
                <section key={job.id} className="mb-8">
                    <h2 className="mb-3 text-lg font-semibold text-dark-blue">
                        {job.name || `Kontejneri #${job.id}`} · {job.type}
                        {job.forCompany && <span className="block text-sm font-normal text-muted">E lirë për kompaninë</span>}
                    </h2>

                    {job.orders.map((order) => (
                        <article key={order.id} className="mb-4 flex flex-col gap-3 rounded-card bg-background p-5 shadow-card">
                            <div>
                                <p className="font-bold">{order.number || `Porosia #${order.id}`}</p>
                                <p className="text-sm text-muted">
                                    {[order.description, `${order.quantity} copë`, `${order.weight} kg`, `${order.length} × ${order.width} × ${order.height} cm`]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                            </div>

                            <Stop title="Merre te" stop={order.pickup}/>
                            <Stop title="Dorëzoje te" stop={order.dropoff}/>

                            {order.deliveredAt ? (
                                <p className="font-semibold text-success">E dorëzuar</p>
                            ) : order.pickedUpAt ? (
                                <Button disabled={busyId !== null} onClick={() => update("/deliver", order.id)}>
                                    U dorëzua
                                </Button>
                            ) : (
                                <Button variant="outline" disabled={busyId !== null} onClick={() => update("/pick-up", order.id)}>
                                    E mora
                                </Button>
                            )}
                        </article>
                    ))}
                </section>
            ))}
        </div>
    );
};

export default Dashboard;
