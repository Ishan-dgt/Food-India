module.exports = (io) => {
  const connectedUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Authenticate and join user room
    socket.on('authenticate', (data) => {
      const { userId, role } = data;
      connectedUsers.set(socket.id, { userId, role });
      socket.join(`user_${userId}`);

      if (role === 'restaurant_owner') {
        socket.join(`restaurant_owner_${userId}`);
      }
      if (role === 'delivery_partner') {
        socket.join(`delivery_${userId}`);
      }

      console.log(`User ${userId} (${role}) joined their room`);
    });

    // Join restaurant room (for receiving orders)
    socket.on('join_restaurant', (restaurantId) => {
      socket.join(`restaurant_${restaurantId}`);
    });

    // Join order tracking room
    socket.on('track_order', (orderId) => {
      socket.join(`order_${orderId}`);
    });

    // Leave order tracking
    socket.on('stop_tracking', (orderId) => {
      socket.leave(`order_${orderId}`);
    });

    // Delivery partner location update
    socket.on('update_location', (data) => {
      const { orderId, lat, lng } = data;
      if (orderId) {
        io.to(`order_${orderId}`).emit('location_update', { lat, lng, timestamp: new Date() });
      }
    });

    // Restaurant accepts order
    socket.on('accept_order', (orderId) => {
      io.to(`order_${orderId}`).emit('order_accepted', { orderId });
    });

    // Live chat message
    socket.on('chat_message', (data) => {
      const { orderId, message, sender } = data;
      io.to(`order_${orderId}`).emit('chat_message', { message, sender, timestamp: new Date() });
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      const user = connectedUsers.get(socket.id);
      if (user) {
        console.log(`User ${user.userId} disconnected`);
        connectedUsers.delete(socket.id);
      }
    });
  });

  return io;
};
