import { Component, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatService } from '../Services/chatService/chat-service';
import { FormsModule, NgModel } from '@angular/forms';
import { NgFor, NgClass, NgStyle, NgIf } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, NgFor, NgClass, NgStyle, NgIf],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly title = signal('Chat-UI');
  message = '';
  messagesList = signal<any>([]);
  typingUser = signal('');
  typingTimeout: any;
  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    this.chatService.initializeChat();

    this.chatService.chatMessages$.subscribe((message: any) => {
      this.messagesList.set(message);
    });

    this.chatService.typingUser$.subscribe((user: any) => {
      this.typingUser.set(user);

      // Clear old timeout
      if (this.typingTimeout) {
        clearTimeout(this.typingTimeout);
      }

      // Hide typing after 2 seconds of no Typing event
      this.typingTimeout = setTimeout(() => {
        this.typingUser.set('');
      }, 1000);
    });
  }

  sendMessage() {
    this.chatService.sendMessage(this.message);
    this.message = '';
  }

  onTyping() {
    this.chatService.sendTyping('User');
  }
}
