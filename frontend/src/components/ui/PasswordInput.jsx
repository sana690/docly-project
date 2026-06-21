import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import Input from "./Input";

export default function PasswordInput({ value, onChange, placeholder = "Password" }) {
  const [show, setShow] = useState(false);

  return (
    <div className="relative">
      <Input
        type={show ? "text" : "password"}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setShow((prev) => !prev)}
        className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-blue-700"
        title={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
