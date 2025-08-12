"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { 
  MessageSquare, 
  Send, 
  Clock, 
  User, 
  Plus, 
  Search,
  Building,
  Briefcase
} from "lucide-react"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"

interface Conversation {
  otherUserId: string
  otherUserName: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

interface Message {
  id: string
  content: string
  senderId: string
  receiverId: string
  createdAt: string
  isRead: boolean
  sender: {
    name: string
    email: string
  }
  receiver: {
    name: string
    email: string
  }
}

interface Recipient {
  id: string
  name: string
  email: string
  role: string
  companyName?: string
  isApplicant?: boolean
  location?: string
  skills?: string[]
  experience?: string
}

interface MessagesInterfaceProps {
  userId: string
  initialRecipientId?: string
}

export function MessagesInterface({ userId, initialRecipientId }: MessagesInterfaceProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [recipients, setRecipients] = useState<Recipient[]>([])
  const [selectedRecipient, setSelectedRecipient] = useState<string>("")
  const [newConversationMessage, setNewConversationMessage] = useState("")
  const [showNewMessageDialog, setShowNewMessageDialog] = useState(false)
  const [creatingConversation, setCreatingConversation] = useState(false)

  useEffect(() => {
    fetchConversations()
    fetchRecipients()
  }, [userId])

  useEffect(() => {
    // If we have an initial recipient, open the new message dialog
    if (initialRecipientId && recipients.length > 0) {
      setSelectedRecipient(initialRecipientId)
      setShowNewMessageDialog(true)
    }
  }, [initialRecipientId, recipients])

  useEffect(() => {
    if (selectedConversation) {
      fetchMessages(selectedConversation.otherUserId)
    }
  }, [selectedConversation])

  const fetchConversations = async () => {
    try {
      const response = await fetch(`/api/messages?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setConversations(data)
      }
    } catch (error) {
      console.error("Error fetching conversations:", error)
    } finally {
      setLoading(false)
    }
  }

  const fetchRecipients = async () => {
    try {
      const response = await fetch(`/api/messages/recipients?userId=${userId}`)
      if (response.ok) {
        const data = await response.json()
        setRecipients(data)
      }
    } catch (error) {
      console.error("Error fetching recipients:", error)
    }
  }

  const createNewConversation = async () => {
    if (!selectedRecipient || !newConversationMessage.trim()) return

    setCreatingConversation(true)
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: selectedRecipient,
          content: newConversationMessage,
        }),
      })

      if (response.ok) {
        const message = await response.json()
        
        // Add new conversation to the list
        const recipient = recipients.find(r => r.id === selectedRecipient)
        if (recipient) {
          const newConversation: Conversation = {
            otherUserId: recipient.id,
            otherUserName: recipient.companyName || recipient.name,
            lastMessage: newConversationMessage,
            lastMessageTime: new Date().toISOString(),
            unreadCount: 0,
          }
          setConversations([newConversation, ...conversations])
          setSelectedConversation(newConversation)
        }
        
        // Reset form
        setSelectedRecipient("")
        setNewConversationMessage("")
        setShowNewMessageDialog(false)
      }
    } catch (error) {
      console.error("Error creating conversation:", error)
    } finally {
      setCreatingConversation(false)
    }
  }

  const fetchMessages = async (otherUserId: string) => {
    try {
      const response = await fetch(`/api/messages?userId=${userId}&otherUserId=${otherUserId}`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data)
      }
    } catch (error) {
      console.error("Error fetching messages:", error)
    }
  }

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedConversation) return

    setSending(true)
    try {
      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          receiverId: selectedConversation.otherUserId,
          content: newMessage,
        }),
      })

      if (response.ok) {
        const message = await response.json()
        setMessages([...messages, message])
        setNewMessage("")
        
        // Update conversation list
        const updatedConversations = conversations.map(conv => 
          conv.otherUserId === selectedConversation.otherUserId 
            ? { ...conv, lastMessage: newMessage, lastMessageTime: new Date().toISOString() }
            : conv
        )
        setConversations(updatedConversations)
      }
    } catch (error) {
      console.error("Error sending message:", error)
    } finally {
      setSending(false)
    }
  }

  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) return "Yesterday"
    if (diffDays < 7) return date.toLocaleDateString("en-US", { weekday: "long" })
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i}>
            <CardHeader>
                          <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
            <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
            </CardHeader>
          </Card>
        ))}
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Conversations List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Conversations</CardTitle>
              <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    New Message
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Start a New Conversation</DialogTitle>
                    <DialogDescription>
                      Send a message to an employer or job seeker
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Select Recipient</label>
                      <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose who to message..." />
                        </SelectTrigger>
                        <SelectContent>
                          {recipients.map((recipient) => (
                            <SelectItem key={recipient.id} value={recipient.id}>
                              <div className="flex items-center gap-2">
                                {recipient.role === "EMPLOYER" ? (
                                  <Building className="h-4 w-4" />
                                ) : (
                                  <User className="h-4 w-4" />
                                )}
                                <span>{recipient.companyName || recipient.name}</span>
                                {recipient.role === "EMPLOYER" ? (
                                  <Badge variant="outline" className="text-xs">
                                    {recipient.role}
                                  </Badge>
                                ) : (
                                  <div className="flex items-center gap-1">
                                    {recipient.isApplicant && (
                                      <Badge variant="secondary" className="text-xs">
                                        Applicant
                                      </Badge>
                                    )}
                                    {recipient.location && (
                                      <Badge variant="outline" className="text-xs">
                                        📍 {recipient.location}
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </div>
                              {recipient.role === "JOB_SEEKER" && (recipient.skills || recipient.experience) && (
                                <div className="text-xs text-muted-foreground mt-1">
                                  {recipient.skills && recipient.skills.slice(0, 2).join(", ")}
                                  {recipient.experience && ` • ${recipient.experience}`}
                                </div>
                              )}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Message</label>
                      <Textarea
                        placeholder="Type your message..."
                        value={newConversationMessage}
                        onChange={(e) => setNewConversationMessage(e.target.value)}
                        rows={3}
                      />
                    </div>
                    
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => setShowNewMessageDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        onClick={createNewConversation}
                        disabled={!selectedRecipient || !newConversationMessage.trim() || creatingConversation}
                      >
                        {creatingConversation ? (
                          <>
                            <Clock className="h-4 w-4 mr-2 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-2" />
                            Send Message
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent className="text-center py-12">
            <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
            <p className="text-muted-foreground">
              Start connecting with other users to see messages here
            </p>
          </CardContent>
        </Card>

        {/* Messages */}
        <Card className="lg:col-span-2 flex flex-col">
          <CardContent className="flex-1 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4" />
              <p>Start a new conversation to begin messaging</p>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
      {/* Conversations List */}
      <Card className="lg:col-span-1">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Conversations</CardTitle>
            <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
              <DialogTrigger asChild>
                <Button size="sm" variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  New Message
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Start a New Conversation</DialogTitle>
                  <DialogDescription>
                    Send a message to an employer or job seeker
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Select Recipient</label>
                    <Select value={selectedRecipient} onValueChange={setSelectedRecipient}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose who to message..." />
                      </SelectTrigger>
                                             <SelectContent>
                         {recipients.map((recipient) => (
                           <SelectItem key={recipient.id} value={recipient.id}>
                             <div className="flex items-center gap-2">
                               {recipient.role === "EMPLOYER" ? (
                                 <Building className="h-4 w-4" />
                               ) : (
                                 <User className="h-4 w-4" />
                               )}
                               <span>{recipient.companyName || recipient.name}</span>
                               {recipient.role === "EMPLOYER" ? (
                                 <Badge variant="outline" className="text-xs">
                                   {recipient.role}
                                 </Badge>
                               ) : (
                                 <div className="flex items-center gap-1">
                                   {recipient.isApplicant && (
                                     <Badge variant="secondary" className="text-xs">
                                       Applicant
                                     </Badge>
                                   )}
                                   {recipient.location && (
                                     <Badge variant="outline" className="text-xs">
                                       📍 {recipient.location}
                                     </Badge>
                                   )}
                                 </div>
                               )}
                             </div>
                             {recipient.role === "JOB_SEEKER" && (recipient.skills || recipient.experience) && (
                               <div className="text-xs text-muted-foreground mt-1">
                                 {recipient.skills && recipient.skills.slice(0, 2).join(", ")}
                                 {recipient.experience && ` • ${recipient.experience}`}
                               </div>
                             )}
                           </SelectItem>
                         ))}
                       </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message</label>
                    <Textarea
                      placeholder="Type your message..."
                      value={newConversationMessage}
                      onChange={(e) => setNewConversationMessage(e.target.value)}
                      rows={3}
                    />
                  </div>
                  
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="outline"
                      onClick={() => setShowNewMessageDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={createNewConversation}
                      disabled={!selectedRecipient || !newConversationMessage.trim() || creatingConversation}
                    >
                      {creatingConversation ? (
                        <>
                          <Clock className="h-4 w-4 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4 mr-2" />
                          Send Message
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-2 max-h-[500px] overflow-y-auto">
          {conversations.map((conversation) => (
            <div
              key={conversation.otherUserId}
              className={`p-3 rounded-lg cursor-pointer hover:bg-muted transition-colors ${
                selectedConversation?.otherUserId === conversation.otherUserId
                  ? "bg-muted border-l-4 border-l-primary"
                  : ""
              }`}
              onClick={() => setSelectedConversation(conversation)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback>
                      <User className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-sm">{conversation.otherUserName}</p>
                    <p className="text-xs text-muted-foreground line-clamp-1">
                      {conversation.lastMessage}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">
                    {formatDate(conversation.lastMessageTime)}
                  </p>
                  {conversation.unreadCount > 0 && (
                    <Badge variant="secondary" className="mt-1">
                      {conversation.unreadCount}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Messages */}
      <Card className="lg:col-span-2 flex flex-col">
        {selectedConversation ? (
          <>
            <CardHeader className="border-b">
              <CardTitle className="flex items-center space-x-2">
                <Avatar className="h-6 w-6">
                  <AvatarFallback>
                    <User className="h-3 w-3" />
                  </AvatarFallback>
                </Avatar>
                <span>{selectedConversation.otherUserName}</span>
              </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 p-4 space-y-4 max-h-[400px] overflow-y-auto">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.senderId === userId ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] p-3 rounded-lg ${
                      message.senderId === userId
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      {formatTime(message.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>

            <div className="p-4 border-t">
              <div className="flex space-x-2">
                <Textarea
                  placeholder="Type your message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && !e.shiftKey && sendMessage()}
                  className="flex-1"
                  rows={2}
                />
                <Button onClick={sendMessage} disabled={sending || !newMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <CardContent className="flex-1 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MessageSquare className="h-12 w-12 mx-auto mb-4" />
              <p>Select a conversation to start messaging</p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  )
}
