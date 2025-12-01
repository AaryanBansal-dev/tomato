"use client";
import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Search, Phone, Video, Send, Bot, User } from "lucide-react";
import { trpc } from "@/utils/trpc";
import { toast } from "sonner";

interface Message {
	id: string;
	text: string;
	sender: "user" | "ai";
	time: string;
}

export default function ChatsPage() {
	const [input, setInput] = useState("");
	const [messages, setMessages] = useState<Message[]>([
		{
			id: "1",
			text: "Hello! I'm your Tomato AI assistant. I can help you with your orders, cart, or any other questions. How can I help you today?",
			sender: "ai",
			time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
		},
	]);
	const [isTyping, setIsTyping] = useState(false);
	const messagesEndRef = useRef<HTMLDivElement>(null);

	const chatMutation = trpc.chatWithAI.useMutation({
		onSuccess: (data) => {
			const aiMessage: Message = {
				id: Date.now().toString(),
				text: data.message,
				sender: "ai",
				time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
			};
			setMessages((prev) => [...prev, aiMessage]);
			setIsTyping(false);
		},
		onError: (error) => {
			toast.error("Failed to send message: " + error.message);
			setIsTyping(false);
		},
	});

	const scrollToBottom = () => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
	};

	useEffect(() => {
		scrollToBottom();
	}, [messages, isTyping]);

	const handleSend = () => {
		if (!input.trim()) return;

		const userMessage: Message = {
			id: Date.now().toString(),
			text: input,
			sender: "user",
			time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
		};

		setMessages((prev) => [...prev, userMessage]);
		setInput("");
		setIsTyping(true);

		chatMutation.mutate({ message: input });
	};

	const handleKeyPress = (e: React.KeyboardEvent) => {
		if (e.key === "Enter") {
			handleSend();
		}
	};

	return (
		<div className="animate-fade-in h-[calc(100vh-140px)] flex flex-col">
			<h2 className="text-2xl font-bold text-gray-800 mb-6">AI Assistant</h2>
			
			<div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
				{/* Chat Header */}
				<div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
					<div className="flex items-center gap-3">
						<div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
							<Bot size={24} />
						</div>
						<div>
							<h4 className="font-bold text-gray-800">Tomato AI</h4>
							<div className="flex items-center gap-1.5">
								<span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
								<p className="text-xs text-gray-500">Online</p>
							</div>
						</div>
					</div>
				</div>
				
				{/* Messages */}
				<div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-50/30">
					{messages.map((msg) => (
						<div
							key={msg.id}
							className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
						>
							<div
								className={`max-w-[80%] md:max-w-[70%] rounded-2xl p-4 shadow-sm ${
									msg.sender === "user"
										? "bg-orange-500 text-white rounded-tr-sm"
										: "bg-white text-gray-800 border border-gray-100 rounded-tl-sm"
								}`}
							>
								<p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
								<span
									className={`text-[10px] mt-1 block ${
										msg.sender === "user" ? "text-orange-100" : "text-gray-400"
									}`}
								>
									{msg.time}
								</span>
							</div>
						</div>
					))}
					
					{isTyping && (
						<div className="flex justify-start">
							<div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm p-4 shadow-sm flex gap-1">
								<span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
								<span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
								<span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
							</div>
						</div>
					)}
					<div ref={messagesEndRef} />
				</div>
				
				{/* Input */}
				<div className="p-4 bg-white border-t border-gray-100">
					<div className="flex gap-2 max-w-4xl mx-auto">
						<input
							type="text"
							value={input}
							onChange={(e) => setInput(e.target.value)}
							onKeyDown={handleKeyPress}
							placeholder="Ask about your orders, cart, or recommendations..."
							className="flex-1 px-6 py-3 bg-gray-50 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:bg-white transition-all"
							disabled={isTyping}
						/>
						<button
							onClick={handleSend}
							disabled={!input.trim() || isTyping}
							className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-orange-200 hover:shadow-orange-300 transform hover:scale-105 active:scale-95"
						>
							<Send size={20} className={isTyping ? "opacity-0" : "ml-0.5"} />
						</button>
					</div>
				</div>
			</div>
		</div>
	);
}
