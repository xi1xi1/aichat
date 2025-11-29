package com.example.aichat.service.impl;

import com.example.aichat.model.ChatRoom;
import com.example.aichat.service.AiManage;
import com.example.aichat.service.ChatService;
import com.volcengine.ark.runtime.model.completion.chat.ChatMessage;
import com.volcengine.ark.runtime.model.completion.chat.ChatMessageRole;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class ChatServiceImpl implements ChatService {
    @Resource
    private AiManage aiManager;
    //一个map结构，根据roomId,存储已经发生的对话
    Map<Long, List<ChatMessage>> chatHistories = new HashMap<>();
    @Override
    public String doChat(Long roomId, String userPrompt) {
        //1.需要根据roomId,来查找历史记录，构建对话列表
        List<ChatMessage> messages = new ArrayList<>();
//        final ChatMessage systemMessage = ChatMessage.builder().role(ChatMessageRole.SYSTEM).content(systemPrompt).build();
        final ChatMessage userMessage = ChatMessage.builder().role(ChatMessageRole.USER).content(userPrompt).build();

        //1.1如果是开始，我们要新建一个map,并将roomId
        if(!chatHistories.containsKey(roomId) && userPrompt.equals("开始")) {
            chatHistories.put(roomId, messages);
//            messages.add(systemMessage);
        }else{
            //1.2如果不是开始，我们只需要根据roomId,取到历史对话
            messages = chatHistories.get(roomId);
        }
        messages.add(userMessage);

        //2.将对话列表发给ai，dochat
        String answer = aiManager.doChat(messages);
        final  ChatMessage answerMessage = ChatMessage.builder().role(ChatMessageRole.ASSISTANT).content(answer).build();
        messages.add(answerMessage);

        if(answer.contains("游戏结束")){
            chatHistories.remove(roomId);
        }
        //3.返回结果
        return answer;
    }

    @Override
    public List<ChatRoom> getChatRooms() {
        List<ChatRoom> chatRoomList = new ArrayList<>();
        for(Map.Entry<Long, List<ChatMessage>> entry : chatHistories.entrySet()){
            ChatRoom chatRoom = new ChatRoom();
            chatRoom.setRoomId(entry.getKey());
            List<ChatMessage> messages = entry.getValue();
            chatRoom.setChatMessage(messages);
            chatRoomList.add(chatRoom);
        }
        return chatRoomList;
    }
}
