import ChatInterface from "../components/chat-interface";
import HomeActions from "../components/home-actions";

export default function Home() {
  return (
    <main className="chat">
      <ChatInterface />
      <HomeActions />
    </main>
  );
}
