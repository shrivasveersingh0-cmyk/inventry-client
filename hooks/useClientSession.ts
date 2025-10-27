import { useState, useEffect } from 'react'

export function useClientSession() {
  const [clientId, setClientId] = useState('')
  const [clientData, setClientData] = useState(null)

  useEffect(() => {
    // Local storage se existing client data check karo
    const storedClientId = localStorage.getItem('currentClientId')
    const storedClientData = localStorage.getItem('clientData')
    
    if (storedClientId && storedClientData) {
      setClientId(storedClientId)
      setClientData(JSON.parse(storedClientData))
    } else {
      // Naya client ID generate karo
      const newClientId = `CL${Date.now()}${Math.random().toString(36).substr(2, 5)}`.toUpperCase()
      setClientId(newClientId)
      localStorage.setItem('currentClientId', newClientId)
    }
  }, [])

  const updateClientData = (data) => {
    const clientInfo = {
      clientId,
      customerName: data.customerName,
      phone: data.phone,
      email: data.email,
      lastEnquiry: new Date().toISOString(),
      enquiryCount: (clientData?.enquiryCount || 0) + 1
    }
    setClientData(clientInfo)
    localStorage.setItem('clientData', JSON.stringify(clientInfo))
  }

  const startNewEnquiry = () => {
    // Naya enquiry ke liye form reset karo, par client details retain rakhna
    setClientData(prev => prev ? { ...prev, lastEnquiry: new Date().toISOString() } : null)
  }

  return {
    clientId,
    clientData,
    updateClientData,
    startNewEnquiry
  }
}