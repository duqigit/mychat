import ChatInterface from '../../components/ChatInterface';
import ProtectedRoute from '../../components/ProtectedRoute';

export default function ChatWithIdPage() {
  return (
    <ProtectedRoute>
      <ChatInterface />
    </ProtectedRoute>
  );
}
