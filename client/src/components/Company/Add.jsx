import { useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { backendUrl } from '../../config'
import PageHeader from '../PageHeader'
import { Button } from '@/components/shadcn/button'
import { Input } from '@/components/shadcn/input'
import { Label } from '@/components/shadcn/label'

const emptyForm = { name: "", email: "", phone: "", address: "" }

const fields = [
  { name: "name", label: "Emri i kompanisë", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Telefoni", type: "tel" },
  { name: "address", label: "Adresa", type: "text" },
]

const Add = () => {

  const [form, setForm] = useState(emptyForm)
  const [message, setMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  const onSubmitHandler = async (e) => {
    e.preventDefault()
    setMessage(null)
    setSaving(true)

    try {
      // the admin login does not exist yet; it should save its token as "adminToken"
      const token = localStorage.getItem("adminToken")
      const { data } = await axios.post(`${backendUrl}/api/company/add`, form, { headers: { token } })

      if (data.success) {
        setForm(emptyForm)
        setMessage({ ok: true, text: "Kompania u shtua." })
      } else if (data.message === "Not authorized") {
        setMessage({ ok: false, text: "Duhet të hysh si admin për të shtuar kompani." })
      } else {
        setMessage({ ok: false, text: "Kompania nuk u shtua. Kontrollo të dhënat dhe provo përsëri." })
      }
    } catch {
      setMessage({ ok: false, text: "Serveri nuk po përgjigjet. Kompania nuk u shtua." })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Shto kompani" sample={false} />

      <form onSubmit={onSubmitHandler} className="glass-panel flex max-w-2xl flex-col gap-5 p-5 sm:p-8">

        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map(({ name, label, type }) => (
            <div key={name} className="flex flex-col gap-2">
              <Label htmlFor={name} className="text-base font-semibold">{label}</Label>
              <Input
                id={name}
                type={type}
                value={form[name]}
                onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                className="h-11 rounded-xl bg-white/80"
                required
              />
            </div>
          ))}
        </div>

        {message && (
          <p role={message.ok ? "status" : "alert"} className={`font-medium ${message.ok ? "text-success" : "text-danger"}`}>
            {message.text}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" disabled={saving} className="h-11 rounded-xl text-base">
            {saving ? "Duke ruajtur…" : "Shto kompaninë"}
          </Button>
          <Button asChild variant="ghost" size="lg" className="h-11 rounded-xl text-base">
            <Link to="/companies">Kthehu te lista</Link>
          </Button>
        </div>

      </form>
    </>
  )
}

export default Add
