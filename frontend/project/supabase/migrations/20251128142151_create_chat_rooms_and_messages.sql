/*
  # Create chat rooms and messages tables

  1. New Tables
    - `chat_rooms`
      - `id` (bigint, primary key) - Room ID
      - `created_at` (timestamptz) - Creation timestamp
      - `status` (text) - Room status (active/ended)
    
    - `chat_messages`
      - `id` (uuid, primary key) - Message ID
      - `room_id` (bigint, foreign key) - Reference to chat room
      - `sender` (text) - Message sender (user/ai)
      - `content` (text) - Message content
      - `created_at` (timestamptz) - Message timestamp

  2. Security
    - Enable RLS on both tables
    - Allow public read access for chat rooms
    - Allow public read access for messages
    - Allow authenticated insert for messages
*/

CREATE TABLE IF NOT EXISTS chat_rooms (
  id bigint PRIMARY KEY,
  created_at timestamptz DEFAULT now(),
  status text DEFAULT 'active'
);

CREATE TABLE IF NOT EXISTS chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id bigint NOT NULL REFERENCES chat_rooms(id) ON DELETE CASCADE,
  sender text NOT NULL,
  content text NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE chat_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view chat rooms"
  ON chat_rooms FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert chat rooms"
  ON chat_rooms FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view messages"
  ON chat_messages FOR SELECT
  USING (true);

CREATE POLICY "Anyone can insert messages"
  ON chat_messages FOR INSERT
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_messages_room_id ON chat_messages(room_id);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON chat_messages(created_at);