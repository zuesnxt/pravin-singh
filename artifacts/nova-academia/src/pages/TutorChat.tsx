import { useState, useRef, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { 
  useGetStudent, 
  useCreateStudentSession, 
  useGetSession, 
  useSendMessage,
  getGetStudentQueryKey,
  getGetSessionQueryKey
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Send, User, Bot, AlertCircle } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function TutorChat() {
  const { id } = useParams();
  const studentId = Number(id);
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1]);
  const initialSessionId = searchParams.get('sessionId') ? Number(searchParams.get('sessionId')) : null;

  const [sessionId, setSessionId] = useState<number | null>(initialSessionId);
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("");
  const [inputMessage, setInputMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  const { data: student } = useGetStudent(studentId, { query: { enabled: !!studentId, queryKey: getGetStudentQueryKey(studentId) } });
  const { data: session, isLoading: loadingSession } = useGetSession(sessionId || 0, { query: { enabled: !!sessionId, queryKey: getGetSessionQueryKey(sessionId || 0) } });
  
  const createSession = useCreateStudentSession();
  const sendMessage = useSendMessage();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [session?.messages, sendMessage.isPending]);

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic || !subject) return;

    createSession.mutate(
      { id: studentId, data: { topic, subject } },
      {
        onSuccess: (newSession) => {
          setSessionId(newSession.id);
        }
      }
    );
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !sessionId) return;

    const messageContent = inputMessage;
    setInputMessage("");

    sendMessage.mutate(
      { id: sessionId, data: { content: messageContent } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSessionQueryKey(sessionId) });
        }
      }
    );
  };

  if (!sessionId) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Start Tutor Session</h1>
          <p className="text-muted-foreground mt-1">Initialize a new AI tutoring session for {student?.name}</p>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Session Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleStartSession} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Topic</label>
                <Input 
                  placeholder="e.g. Backpropagation in Neural Networks" 
                  value={topic} 
                  onChange={e => setTopic(e.target.value)} 
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Subject</label>
                <Select value={subject} onValueChange={setSubject} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select subject" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Machine Learning">Machine Learning</SelectItem>
                    <SelectItem value="Deep Learning">Deep Learning</SelectItem>
                    <SelectItem value="Natural Language Processing">Natural Language Processing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={createSession.isPending || !topic || !subject}>
                {createSession.isPending ? "Starting..." : "Start Session"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl mx-auto bg-card border rounded-lg shadow-sm overflow-hidden">
      <div className="p-4 border-b bg-muted/30 flex justify-between items-center shrink-0">
        <div>
          <h2 className="font-serif font-bold text-lg">{session?.topic || 'Loading...'}</h2>
          <p className="text-xs text-muted-foreground">{session?.subject} • {student?.name}</p>
        </div>
        <div className="px-3 py-1 bg-green-50 text-green-700 text-xs font-medium rounded-full border border-green-200 flex items-center">
          <span className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></span>
          Active Session
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
        {loadingSession ? (
          <div className="flex items-center justify-center h-full text-muted-foreground">Loading messages...</div>
        ) : !session?.messages?.length ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground text-sm">
            <Brain className="h-10 w-10 mb-2 opacity-50" />
            <p>Session started. Send a message to begin the conversation.</p>
          </div>
        ) : (
          session.messages.map((msg) => (
            <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-sidebar text-sidebar-foreground'
              }`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                msg.role === 'user' 
                  ? 'bg-primary text-primary-foreground rounded-tr-sm' 
                  : 'bg-muted text-foreground rounded-tl-sm border shadow-sm'
              }`}>
                {msg.role === 'assistant' && (
                  <p className="text-xs font-semibold text-primary mb-1">Nova Tutor</p>
                )}
                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
              </div>
            </div>
          ))
        )}
        
        {sendMessage.isPending && (
          <div className="flex gap-3">
             <div className="w-8 h-8 rounded-full bg-sidebar text-sidebar-foreground flex items-center justify-center shrink-0">
               <Bot size={16} />
             </div>
             <div className="bg-muted text-foreground rounded-2xl rounded-tl-sm px-4 py-3 text-sm border shadow-sm flex items-center gap-1">
               <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce"></div>
               <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
               <div className="w-2 h-2 bg-muted-foreground/40 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
             </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-background shrink-0">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input 
            placeholder="Type your message..." 
            value={inputMessage}
            onChange={e => setInputMessage(e.target.value)}
            disabled={sendMessage.isPending || loadingSession}
            className="flex-1"
          />
          <Button type="submit" disabled={!inputMessage.trim() || sendMessage.isPending || loadingSession}>
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}