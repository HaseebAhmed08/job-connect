import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'file:../../db/custom.db'
    }
  }
});

const httpServer = createServer();
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Join a room (conversation with another user)
  socket.on('joinRoom', async ({ userId, otherUserId }) => {
    const roomId = [userId, otherUserId].sort().join('-');
    socket.join(roomId);
    console.log(`User ${userId} joined room ${roomId}`);

    // Send message history
    try {
      const messages = await prisma.message.findMany({
        where: {
          OR: [
            { senderId: userId, receiverId: otherUserId },
            { senderId: otherUserId, receiverId: userId }
          ]
        },
        orderBy: { createdAt: 'asc' },
        take: 50
      });

      socket.emit('messageHistory', messages);
    } catch (error) {
      console.error('Error fetching message history:', error);
    }
  });

  // Send message
  socket.on('sendMessage', async (data) => {
    const { senderId, receiverId, content } = data;

    try {
      // Save message to database
      const message = await prisma.message.create({
        data: {
          senderId,
          receiverId,
          content
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              profilePic: true
            }
          }
        }
      });

      // Get room ID
      const roomId = [senderId, receiverId].sort().join('-');

      // Emit to room
      io.to(roomId).emit('newMessage', message);

      // Also emit to receiver specifically for notification
      socket.to(receiverId).emit('messageNotification', {
        senderId,
        senderName: message.sender.name,
        content
      });
    } catch (error) {
      console.error('Error saving message:', error);
      socket.emit('messageError', { error: 'Failed to send message' });
    }
  });

  // Mark messages as read
  socket.on('markAsRead', async ({ senderId, receiverId }) => {
    try {
      await prisma.message.updateMany({
        where: {
          senderId,
          receiverId,
          isRead: false
        },
        data: {
          isRead: true
        }
      });

      const roomId = [senderId, receiverId].sort().join('-');
      io.to(roomId).emit('messagesRead', { senderId, receiverId });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });

  // Typing indicator
  socket.on('typing', ({ receiverId }) => {
    socket.to(receiverId).emit('userTyping', { userId: socket.handshake.auth.userId });
  });

  socket.on('stopTyping', ({ receiverId }) => {
    socket.to(receiverId).emit('userStoppedTyping', { userId: socket.handshake.auth.userId });
  });

  // Disconnect
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3003;

httpServer.listen(PORT, () => {
  console.log(`Chat server running on port ${PORT}`);
});
