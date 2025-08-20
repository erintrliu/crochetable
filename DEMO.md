# VoiceCall Demo Guide

## 🚀 Quick Start

1. **Start the server:**
   ```bash
   ./start.sh
   # or
   npm start
   ```

2. **Open your browser:**
   Navigate to `http://localhost:3000`

3. **Test the application:**
   - Create a room and share the room ID
   - Open another browser tab/window to simulate a second user
   - Join the same room from the second browser
   - Test voice communication

## 🧪 Testing Scenarios

### Scenario 1: Basic Call Setup
1. **User A (Caller):**
   - Click "Create Room"
   - Note the generated room ID
   - Share the room ID with User B

2. **User B (Callee):**
   - Enter the room ID from User A
   - Click "Join Room"
   - Allow microphone access when prompted

3. **Result:** Both users should see "Connected" status

### Scenario 2: Call Controls
- **Mute/Unmute:** Click the microphone button
- **Speaker Toggle:** Click the speaker button
- **Hang Up:** Click the red hang-up button

### Scenario 3: Test Features
- **Random Call:** Generates a random room ID
- **Test Call:** Simulates an incoming call

## 🔧 Troubleshooting

### Common Issues:
1. **"Microphone permission denied"**
   - Click the microphone icon in your browser's address bar
   - Select "Allow" for microphone access

2. **"Connection failed"**
   - Ensure both users are in the same room
   - Check browser console for errors
   - Verify server is running on port 3000

3. **"No audio"**
   - Check microphone settings
   - Ensure audio devices are connected
   - Try refreshing the page

## 📱 Browser Testing

### Test with Multiple Browsers:
- Chrome + Firefox
- Chrome + Safari
- Mobile + Desktop

### Test with Multiple Tabs:
- Same browser, different tabs
- Same browser, incognito mode

## 🎯 Expected Behavior

1. **Room Creation:** Generates unique room ID
2. **Room Joining:** Connects to existing room
3. **Call Establishment:** WebRTC peer connection
4. **Audio Streaming:** Real-time voice communication
5. **Call Controls:** Mute, speaker, hang up
6. **Status Updates:** Connection status indicators
7. **Call Timer:** Duration tracking

## 🚨 Important Notes

- **HTTPS Required:** WebRTC requires secure context in production
- **Microphone Access:** Must be granted for voice calls
- **Network:** Both users need internet access
- **Firewall:** Some networks may block WebRTC traffic

## 🎉 Success Indicators

- ✅ Both users see "Connected" status
- ✅ Audio streams are established
- ✅ Call controls are responsive
- ✅ Call timer is running
- ✅ Status indicators show green

---

**Happy Testing! 🎤📞**
