import ChatInterface from "../components/chat-interface";
import HomeActions from "../components/home-actions";

export default function Home() {
  return (
    <main className="chat home-page">
      <div className="home-intro">
        <p className="home-eyebrow"><span aria-hidden="true" /> YOUR PERSONAL LEARNING SPACE</p>
        <h1>Curiosity, meet your study partner.</h1>
        <p className="home-description">Ask a question, untangle a tricky idea, or turn what you know into a plan.</p>
      </div>
      <ChatInterface />
      <HomeActions />
    </main>
  );
}
