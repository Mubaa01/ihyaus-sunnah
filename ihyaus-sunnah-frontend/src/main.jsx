// src/main.jsx

import React from "react"
import ReactDOM from "react-dom/client"
import {
  BrowserRouter,
} from "react-router-dom"

import App from "./App"
import AppErrorBoundary from "./components/common/AppErrorBoundary"
import { Toaster } from "react-hot-toast"

import "./index.css"

import {
  StaffProvider,
} from "./context/StaffContext"

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <BrowserRouter>
      <StaffProvider>
        <AppErrorBoundary>
          <App />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4500,
              style: { borderRadius: "0.75rem", fontFamily: "inherit" },
            }}
          />
        </AppErrorBoundary>
      </StaffProvider>
    </BrowserRouter>
  </React.StrictMode>
)
