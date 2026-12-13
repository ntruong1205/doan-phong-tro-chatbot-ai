import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLenisAos } from '../hooks/useLenisAos'
import { ChatbotWidget } from '../components/chat/ChatbotWidget'
import { Footer } from '../components/common/Footer'
import { Header } from '../components/common/Header'

export interface PublicLayoutOutletContext {
  openChatbot: () => void
}

export function PublicLayout() {
  useLenisAos()
  const [chatbotOpen, setChatbotOpen] = useState(false)
  const location = useLocation()
  const isMapPage = location.pathname === '/map'

  const openChatbot = () => setChatbotOpen(true)

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Header />
      <main className="flex-1">
        <Outlet context={{ openChatbot } satisfies PublicLayoutOutletContext} />
      </main>
      {!isMapPage ? <Footer /> : null}
      <ChatbotWidget
        isOpen={chatbotOpen}
        onToggle={() => setChatbotOpen((prev) => !prev)}
        onClose={() => setChatbotOpen(false)}
      />
    </div>
  )
}
