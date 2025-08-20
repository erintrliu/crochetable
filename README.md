# VoiceCall - Internet Voice Calling Web Application

A modern web application that allows users to make and receive voice calls over the internet using WebRTC technology. Built with HTML5, CSS3, JavaScript, Node.js, and Socket.IO.

## Features

- 🎤 **Real-time Voice Calls**: Make and receive voice calls using WebRTC
- 🌐 **Peer-to-Peer Communication**: Direct connection between users for low latency
- 🏠 **Room-based System**: Create or join rooms for private conversations
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🔇 **Call Controls**: Mute, speaker toggle, and hang up functionality
- ⏱️ **Call Timer**: Track call duration in real-time
- 🔔 **Notifications**: User-friendly notifications for all actions
- 🎨 **Modern UI**: Beautiful gradient design with smooth animations

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Real-time Communication**: Socket.IO
- **Voice Communication**: WebRTC (Web Real-Time Communication)
- **Styling**: CSS Grid, Flexbox, CSS Animations
- **Icons**: Font Awesome

## Prerequisites

- Node.js (version 14.0.0 or higher)
- npm (Node Package Manager)
- Modern web browser with WebRTC support
- Microphone access permission

## Installation

1. **Clone or download the project files**
   ```bash
   # If you have git installed
   git clone <repository-url>
   cd voicecall-app
   
   # Or simply download and extract the files
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## Usage

### Making a Call

1. **Create a Room**
   - Enter a room ID or leave blank to generate one automatically
   - Click "Create Room" button
   - Share the room ID with the person you want to call

2. **Join a Room**
   - Enter the room ID provided by the caller
   - Click "Join Room" button

3. **Quick Actions**
   - **Random Call**: Creates a random room ID and starts a call
   - **Test Call**: Simulates an incoming call for testing

### During a Call

- **Mute/Unmute**: Toggle your microphone on/off
- **Speaker**: Toggle speaker mode
- **Hang Up**: End the call
- **Call Timer**: Shows the duration of the call
- **Status Indicators**: Visual feedback for connection status

### Call Controls

- **Mute Button**: Disable/enable your microphone
- **Speaker Button**: Toggle speaker output
- **Hang Up Button**: End the current call

## How It Works

### WebRTC Implementation

1. **Media Access**: The app requests microphone access from the user
2. **Peer Connection**: Creates a WebRTC peer connection with STUN servers
3. **Signaling**: Uses Socket.IO for signaling between peers
4. **ICE Candidates**: Exchanges ICE candidates for NAT traversal
5. **Media Streams**: Establishes direct peer-to-peer audio connection

### Signaling Server

The Node.js server handles:
- Room management and participant tracking
- WebRTC signaling (offer/answer exchange)
- ICE candidate forwarding
- User connection/disconnection events

## Browser Compatibility

- ✅ Chrome 56+
- ✅ Firefox 52+
- ✅ Safari 11+
- ✅ Edge 79+
- ❌ Internet Explorer (not supported)

## Security Features

- HTTPS required for production (WebRTC requirement)
- STUN servers for NAT traversal
- No audio recording or storage
- Peer-to-peer communication (no server audio relay)

## Development

### Project Structure

```
voicecall-app/
├── index.html          # Main HTML file
├── styles.css          # CSS styles
├── script.js           # Main JavaScript application
├── server.js           # Node.js signaling server
├── package.json        # Dependencies and scripts
└── README.md           # This file
```

### Running in Development Mode

```bash
npm run dev
```

This will start the server with nodemon for automatic restarts on file changes.

### Customization

- **STUN Servers**: Modify the `configuration.iceServers` array in `script.js`
- **Port**: Change the port in `server.js` (default: 3000)
- **Styling**: Modify `styles.css` for custom appearance
- **Features**: Extend `script.js` with additional functionality

## Troubleshooting

### Common Issues

1. **Microphone Permission Denied**
   - Allow microphone access in your browser
   - Check browser settings for microphone permissions

2. **Connection Failed**
   - Ensure both users are in the same room
   - Check firewall settings
   - Try refreshing the page

3. **No Audio**
   - Check microphone settings
   - Ensure audio devices are properly connected
   - Check browser console for errors

4. **Server Connection Issues**
   - Verify the server is running on port 3000
   - Check for any firewall restrictions
   - Ensure no other service is using the port

### Debug Mode

Open browser developer tools (F12) to see:
- Connection status
- WebRTC events
- Socket.IO connection logs
- Any JavaScript errors

## Production Deployment

### Requirements

- HTTPS certificate (required for WebRTC)
- Node.js server
- Domain name (optional but recommended)

### Deployment Steps

1. **Set environment variables**
   ```bash
   export PORT=3000
   export NODE_ENV=production
   ```

2. **Use a process manager**
   ```bash
   npm install -g pm2
   pm2 start server.js --name voicecall
   ```

3. **Set up reverse proxy** (Nginx/Apache)
4. **Configure SSL certificate**
5. **Set up monitoring and logging**

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
- Check the troubleshooting section
- Review browser console for errors
- Ensure all dependencies are installed
- Verify microphone permissions

## Future Enhancements

- Video calling support
- Screen sharing
- File transfer
- Group calls
- Call recording
- Push notifications
- Mobile app versions
- End-to-end encryption

---

**Note**: This application is for educational and demonstration purposes. For production use, consider implementing additional security measures and error handling.
