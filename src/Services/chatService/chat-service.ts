import { Injectable } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private hubConnection!: signalR.HubConnection;
  private chatMessages: any = new BehaviorSubject([]);
  private typingUser = new BehaviorSubject<string>('');

  public chatMessages$ = this.chatMessages.asObservable();
  public typingUser$ = this.typingUser.asObservable();

  initializeChat() {
    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl('https://localhost:7240/chathub')
      .withAutomaticReconnect()
      .build();

    this.hubConnection
      .start()
      .then(() => console.log('Connected'))
      .catch((err) => console.log('Error: ', err));

    // Initialize listener
    this.receiveMessages();

    // Initialize typing listener
    this.userTypingListener();
  }

  userTypingListener() {
    this.hubConnection.on('Typing', (user) => {
      this.typingUser.next(user);
    });
  }

  receiveMessages() {
    this.hubConnection.on('ReceiveMessage', (message) => {
      console.log('Msg:', message);
      const incomingMessage = {
        id: Date.now().toString(),
        content: message,
        sender: 'User',
        isOwn: false,
      };
      this.addMessageToChat(incomingMessage);
    });
  }

  sendMessage(message: string) {
    this.hubConnection.invoke('SendMessage', message);

    const incomingMessage = {
      id: Date.now().toString(),
      content: message,
      sender: 'Me',
      isOwn: true,
    };
    this.addMessageToChat(incomingMessage);
  }

  addMessageToChat(message: any) {
    const currentMessages = this.chatMessages.value;
    const updatedMessages = [...currentMessages, message];
    this.chatMessages.next(updatedMessages);
  }

  sendTyping(user: string) {
    this.hubConnection
      .invoke('NotifyTyping', user)
      .catch((err) => console.log('Typing Error:', err));
  }
}
