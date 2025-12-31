import ChatInterface from '../components/ChatInterface';
import ProtectedRoute from '../components/ProtectedRoute';

export default function ChatPage() {
  return (
    <ProtectedRoute>
      <ChatInterface />
    </ProtectedRoute>
  );
}
