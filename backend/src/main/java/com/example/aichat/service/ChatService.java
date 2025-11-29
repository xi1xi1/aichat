package com.example.aichat.service;

import com.example.aichat.model.ChatRoom;

import java.util.List;

public interface ChatService {
    //实现用户与ai聊天；
    String doChat(Long roomId, String userPrompt);
    //返回对话列表；
    List<ChatRoom> getChatRooms();
}
