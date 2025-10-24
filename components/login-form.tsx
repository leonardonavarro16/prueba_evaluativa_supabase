'use client'

import { useState } from "react"
import { GalleryVerticalEnd } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { createClient } from "@supabase/supabase-js"
import { v4 as uuidv4 } from "uuid"

const supabase = createClient(
  "https://hthpdwvnwwahtmtrvueq.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh0aHBkd3Zud3dhaHRtdHJ2dWVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyODk4OTcsImV4cCI6MjA3Njg2NTg5N30.VwAE07wT4gk5ed_1tlO2Nu9D7rAa0C__Eb6TG5_L40Q"
)

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  // ✅ Tipado consistente con los campos de Supabase
  const [email, setEmail] = useState("")
  const [status, setStatus] = useState<"success" | "error" | "duplicate" | "">("")
  const [userData, setUserData] = useState<{ id: string; email: string; created_at: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const id = uuidv4()
    const created_at = new Date().toISOString()

    // ✅ Inserta registro
    const { error } = await supabase.from("logins").insert([
      { id, email, created_at },
    ])

    if (error) {
      if (error.message.includes("duplicate key value")) {
        setStatus("duplicate")
      } else {
        console.error("Error al subir a Supabase:", error.message)
        setStatus("error")
      }
      setUserData(null)
      return
    }

    setStatus("success")
    setEmail("")

    // ✅ Recupera el registro recién insertado
    const { data, error: fetchError } = await supabase
      .from("logins")
      .select("id, email, created_at")
      .eq("email", email)
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    if (fetchError) {
      console.error("Error al recuperar datos:", fetchError.message)
      setUserData(null)
    } else {
      // ⚙️ Coincidir los nombres del tipo
      setUserData({
        id: data.id,
        email: data.email,
        created_at: data.created_at,
      })
    }
  }

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <form onSubmit={handleSubmit}>
        <FieldGroup>
          <div className="flex flex-col items-center gap-2 text-center">
            <a href="#" className="flex flex-col items-center gap-2 font-medium">
              <div className="flex size-8 items-center justify-center rounded-md">
                <GalleryVerticalEnd className="size-6" />
              </div>
              <span className="sr-only">Acme Inc.</span>
            </a>
            <h1 className="text-xl font-bold">Welcome to Acme Inc.</h1>
            <FieldDescription>
              Don&apos;t have an account? <a href="#">Sign up</a>
            </FieldDescription>
          </div>

          <Field>
            <FieldLabel htmlFor="email">Email</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="m@example.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          <Field>
            <Button type="submit">Login</Button>
          </Field>

          {/* ✅ Mensajes de estado */}
          {status === "success" && (
            <p className="text-sm text-green-600">Email registrado correctamente ✅</p>
          )}
          {status === "error" && (
            <p className="text-sm text-red-600">Hubo un error al registrar el email ❌</p>
          )}
          {status === "duplicate" && (
            <p className="text-sm text-yellow-600">Este email ya está registrado ⚠️</p>
          )}

          <FieldSeparator>Or</FieldSeparator>
        </FieldGroup>
      </form>

      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>.
      </FieldDescription>

      {/* ✅ Mostrar datos del usuario recién creado */}
      {userData && (
        <div className="px-6 py-4 border rounded-md bg-gray-50 text-sm text-left">
          <p><strong>ID:</strong> {userData.id}</p>
          <p><strong>Email:</strong> {userData.email}</p>
          <p><strong>Fecha de registro:</strong> {new Date(userData.created_at).toLocaleString()}</p>
        </div>
      )}
    </div>
  )
}