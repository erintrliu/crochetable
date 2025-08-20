class VoiceCallApp {
    constructor() {
        this.localStream = null;
        this.remoteStream = null;
        this.peerConnection = null;
        this.roomId = null;
        this.isInitiator = false;
        this.isMuted = false;
        this.isSpeakerOn = false;
        this.callStartTime = null;
        this.callTimer = null;
        this.socket = null;
        this.remoteUserId = null;
        
        // WebRTC configuration
        this.configuration = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        };
        
        this.init();
    }
    
    init() {
        this.connectToSignalingServer();
        this.bindEvents();
        this.checkPermissions();
    }
    
    bindEvents() {
        // Setup buttons
        document.getElementById('createRoom').addEventListener('click', () => this.createRoom());
        document.getElementById('joinRoom').addEventListener('click', () => this.joinRoom());
        document.getElementById('randomCall').addEventListener('click', () => this.randomCall());
        document.getElementById('testCall').addEventListener('click', () => this.testCall());
        
        // Call control buttons
        document.getElementById('muteBtn').addEventListener('click', () => this.toggleMute());
        document.getElementById('hangupBtn').addEventListener('click', () => this.hangup());
        document.getElementById('speakerBtn').addEventListener('click', () => this.toggleSpeaker());
        
        // Incoming call buttons
        document.getElementById('answerCall').addEventListener('click', () => this.answerCall());
        document.getElementById('declineCall').addEventListener('click', () => this.declineCall());
        
        // Room ID input enter key
        document.getElementById('roomId').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.joinRoom();
            }
        });
    }
    
    connectToSignalingServer() {
        // Connect to the signaling server
        this.socket = io('http://localhost:3000');
        
        this.socket.on('connect', () => {
            console.log('Connected to signaling server');
            this.showNotification('Connected to server', 'success');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from signaling server');
            this.showNotification('Disconnected from server', 'error');
        });
        
        // Handle incoming offers
        this.socket.on('offer', async (data) => {
            console.log('Received offer from:', data.from);
            this.remoteUserId = data.from;
            await this.handleOffer(data.offer);
        });
        
        // Handle incoming answers
        this.socket.on('answer', async (data) => {
            console.log('Received answer from:', data.from);
            await this.handleAnswer(data.answer);
        });
        
        // Handle ICE candidates
        this.socket.on('ice-candidate', async (data) => {
            console.log('Received ICE candidate from:', data.from);
            await this.handleIceCandidate(data.candidate);
        });
        
        // Handle user joined
        this.socket.on('user-joined', (data) => {
            console.log('User joined:', data.userId);
            this.remoteUserId = data.userId;
            this.showNotification('User joined the call', 'success');
            
            if (this.isInitiator) {
                this.createOffer();
            }
        });
        
        // Handle user left
        this.socket.on('user-left', (data) => {
            console.log('User left:', data.userId);
            this.showNotification('User left the call', 'warning');
            this.remoteUserId = null;
            
            // Update UI to show no remote participant
            document.getElementById('remoteParticipant').style.display = 'none';
            document.getElementById('callStatus').textContent = 'User left';
            document.getElementById('callStatus').style.color = '#ff6b6b';
        });
        
        // Handle room updates
        this.socket.on('room-update', (data) => {
            console.log('Room update:', data);
            if (data.participantCount > 1) {
                document.getElementById('callStatus').textContent = 'Connected';
                document.getElementById('callStatus').style.color = '#56ab2f';
            }
        });
    }
    
    async checkPermissions() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(track => track.stop());
            console.log('Microphone permission granted');
        } catch (error) {
            console.error('Microphone permission denied:', error);
            this.showNotification('Please allow microphone access to use voice calls', 'error');
        }
    }
    
    async createRoom() {
        const roomInput = document.getElementById('roomId');
        const roomId = roomInput.value.trim() || this.generateRoomId();
        
        try {
            await this.startCall(roomId, true);
            roomInput.value = roomId;
            this.showNotification(`Room created: ${roomId}`, 'success');
        } catch (error) {
            console.error('Error creating room:', error);
            this.showNotification('Failed to create room', 'error');
        }
    }
    
    async joinRoom() {
        const roomId = document.getElementById('roomId').value.trim();
        if (!roomId) {
            this.showNotification('Please enter a room ID', 'error');
            return;
        }
        
        try {
            await this.startCall(roomId, false);
            this.showNotification(`Joined room: ${roomId}`, 'success');
        } catch (error) {
            console.error('Error joining room:', error);
            this.showNotification('Failed to join room', 'error');
        }
    }
    
    async randomCall() {
        const randomRoom = this.generateRoomId();
        document.getElementById('roomId').value = randomRoom;
        await this.createRoom();
    }
    
    async testCall() {
        // Simulate a test call for demonstration
        this.showNotification('Test call feature - simulate incoming call', 'info');
        setTimeout(() => {
            this.simulateIncomingCall('test-room-123');
        }, 1000);
    }
    
    async startCall(roomId, isInitiator) {
        this.roomId = roomId;
        this.isInitiator = isInitiator;
        
        try {
            // Get user media
            this.localStream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false
            });
            
            // Create peer connection
            this.peerConnection = new RTCPeerConnection(this.configuration);
            
            // Add local stream
            this.localStream.getTracks().forEach(track => {
                this.peerConnection.addTrack(track, this.localStream);
            });
            
            // Handle remote stream
            this.peerConnection.ontrack = (event) => {
                this.remoteStream = event.streams[0];
                this.setupRemoteAudio();
            };
            
            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    // Send ICE candidate to remote peer via signaling server
                    if (this.socket && this.remoteUserId) {
                        this.socket.emit('ice-candidate', {
                            roomId: this.roomId,
                            candidate: event.candidate
                        });
                    }
                }
            };
            
            // Handle connection state changes
            this.peerConnection.onconnectionstatechange = () => {
                console.log('Connection state:', this.peerConnection.connectionState);
                this.updateConnectionStatus();
            };
            
            // Setup local audio
            this.setupLocalAudio();
            
            // Join the room on the signaling server
            if (this.socket) {
                this.socket.emit('join-room', roomId);
            }
            
            // Show active call interface
            this.showActiveCall();
            
            // Start call timer
            this.startCallTimer();
            
            // Update status indicators
            this.updateStatusIndicators();
            
        } catch (error) {
            console.error('Error starting call:', error);
            this.showNotification('Failed to start call: ' + error.message, 'error');
            throw error;
        }
    }
    
    setupLocalAudio() {
        const localAudio = document.getElementById('localAudio');
        localAudio.srcObject = this.localStream;
        localAudio.muted = true; // Always mute local audio to prevent feedback
    }
    
    setupRemoteAudio() {
        const remoteAudio = document.getElementById('remoteAudio');
        remoteAudio.srcObject = this.remoteStream;
        
        // Show remote participant
        document.getElementById('remoteParticipant').style.display = 'block';
        document.getElementById('remoteStatus').classList.add('connected');
    }
    
    showActiveCall() {
        document.getElementById('callSetup').style.display = 'none';
        document.getElementById('incomingCall').style.display = 'none';
        document.getElementById('activeCall').style.display = 'block';
        
        document.getElementById('currentRoom').textContent = this.roomId;
        document.getElementById('callStatus').textContent = this.isInitiator ? 'Calling...' : 'Joining...';
    }
    
    showIncomingCall(roomId) {
        document.getElementById('callSetup').style.display = 'none';
        document.getElementById('activeCall').style.display = 'none';
        document.getElementById('incomingCall').style.display = 'block';
        
        document.getElementById('incomingRoom').textContent = roomId;
    }
    
    simulateIncomingCall(roomId) {
        this.showIncomingCall(roomId);
    }
    
    async answerCall() {
        try {
            await this.startCall(this.roomId, false);
            this.showNotification('Call answered', 'success');
        } catch (error) {
            console.error('Error answering call:', error);
            this.showNotification('Failed to answer call', 'error');
        }
    }
    
    declineCall() {
        this.showCallSetup();
        this.showNotification('Call declined', 'info');
    }
    
    toggleMute() {
        if (this.localStream) {
            const audioTrack = this.localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                this.isMuted = !audioTrack.enabled;
                
                const muteBtn = document.getElementById('muteBtn');
                const icon = muteBtn.querySelector('i');
                const text = muteBtn.querySelector('span');
                
                if (this.isMuted) {
                    icon.className = 'fas fa-microphone-slash';
                    text.textContent = 'Unmute';
                    muteBtn.classList.add('active');
                    document.getElementById('localStatus').classList.add('muted');
                } else {
                    icon.className = 'fas fa-microphone';
                    text.textContent = 'Mute';
                    muteBtn.classList.remove('active');
                    document.getElementById('localStatus').classList.remove('muted');
                }
            }
        }
    }
    
    toggleSpeaker() {
        this.isSpeakerOn = !this.isSpeakerOn;
        const speakerBtn = document.getElementById('speakerBtn');
        const icon = speakerBtn.querySelector('i');
        const text = speakerBtn.querySelector('span');
        
        if (this.isSpeakerOn) {
            icon.className = 'fas fa-volume-mute';
            text.textContent = 'Speaker Off';
            speakerBtn.classList.add('active');
        } else {
            icon.className = 'fas fa-volume-up';
            text.textContent = 'Speaker';
            speakerBtn.classList.remove('active');
        }
    }
    
    hangup() {
        this.stopCall();
        this.showCallSetup();
        this.showNotification('Call ended', 'info');
    }
    
    stopCall() {
        // Stop call timer
        if (this.callTimer) {
            clearInterval(this.callTimer);
            this.callTimer = null;
        }
        
        // Leave room on signaling server
        if (this.socket && this.roomId) {
            this.socket.emit('leave-room', this.roomId);
        }
        
        // Stop local stream
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = null;
        }
        
        // Close peer connection
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }
        
        // Reset audio elements
        document.getElementById('localAudio').srcObject = null;
        document.getElementById('remoteAudio').srcObject = null;
        
        // Hide remote participant
        document.getElementById('remoteParticipant').style.display = 'none';
        
        // Reset status
        this.isMuted = false;
        this.isSpeakerOn = false;
        this.roomId = null;
        this.isInitiator = false;
        this.remoteUserId = null;
    }
    
    showCallSetup() {
        document.getElementById('callSetup').style.display = 'block';
        document.getElementById('activeCall').style.display = 'none';
        document.getElementById('incomingCall').style.display = 'none';
        
        // Reset room input
        document.getElementById('roomId').value = '';
        
        // Reset call status
        document.getElementById('callStatus').textContent = 'Connecting...';
        document.getElementById('callTimer').textContent = '00:00';
    }
    
    startCallTimer() {
        this.callStartTime = Date.now();
        this.callTimer = setInterval(() => {
            const elapsed = Date.now() - this.callStartTime;
            const minutes = Math.floor(elapsed / 60000);
            const seconds = Math.floor((elapsed % 60000) / 1000);
            document.getElementById('callTimer').textContent = 
                `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }, 1000);
    }
    
    updateConnectionStatus() {
        if (!this.peerConnection) return;
        
        const status = document.getElementById('callStatus');
        const connectionState = this.peerConnection.connectionState;
        
        switch (connectionState) {
            case 'connected':
                status.textContent = 'Connected';
                status.style.color = '#56ab2f';
                break;
            case 'connecting':
                status.textContent = 'Connecting...';
                status.style.color = '#f093fb';
                break;
            case 'disconnected':
                status.textContent = 'Disconnected';
                status.style.color = '#ff6b6b';
                break;
            case 'failed':
                status.textContent = 'Connection Failed';
                status.style.color = '#ff6b6b';
                break;
            default:
                status.textContent = 'Unknown';
                status.style.color = '#666';
        }
    }
    
    updateStatusIndicators() {
        // Update local status
        const localStatus = document.getElementById('localStatus');
        localStatus.classList.add('connected');
        
        // Update remote status when connected
        if (this.peerConnection && this.peerConnection.connectionState === 'connected') {
            const remoteStatus = document.getElementById('remoteStatus');
            remoteStatus.classList.add('connected');
        }
    }
    
    generateRoomId() {
        return 'room-' + Math.random().toString(36).substr(2, 9);
    }
    
    async createOffer() {
        try {
            const offer = await this.peerConnection.createOffer();
            await this.peerConnection.setLocalDescription(offer);
            
            // Send offer to remote peer via signaling server
            if (this.socket && this.roomId) {
                this.socket.emit('offer', {
                    roomId: this.roomId,
                    offer: offer
                });
            }
        } catch (error) {
            console.error('Error creating offer:', error);
            this.showNotification('Failed to create offer', 'error');
        }
    }
    
    async handleOffer(offer) {
        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
            const answer = await this.peerConnection.createAnswer();
            await this.peerConnection.setLocalDescription(answer);
            
            // Send answer to remote peer via signaling server
            if (this.socket && this.roomId) {
                this.socket.emit('answer', {
                    roomId: this.roomId,
                    answer: answer
                });
            }
        } catch (error) {
            console.error('Error handling offer:', error);
            this.showNotification('Failed to handle offer', 'error');
        }
    }
    
    async handleAnswer(answer) {
        try {
            await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
        } catch (error) {
            console.error('Error handling answer:', error);
            this.showNotification('Failed to handle answer', 'error');
        }
    }
    
    async handleIceCandidate(candidate) {
        try {
            await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
            console.error('Error handling ICE candidate:', error);
        }
    }
    
    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        // Style the notification
        Object.assign(notification.style, {
            position: 'fixed',
            top: '20px',
            right: '20px',
            padding: '15px 20px',
            borderRadius: '10px',
            color: 'white',
            fontWeight: '600',
            zIndex: '1000',
            transform: 'translateX(100%)',
            transition: 'transform 0.3s ease',
            maxWidth: '300px',
            wordWrap: 'break-word'
        });
        
        // Set background color based on type
        const colors = {
            success: '#56ab2f',
            error: '#ff6b6b',
            info: '#4facfe',
            warning: '#f093fb'
        };
        notification.style.backgroundColor = colors[type] || colors.info;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Animate in
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after 5 seconds
        setTimeout(() => {
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new VoiceCallApp();
});

// Add some CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    .notification {
        box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    
    @media (max-width: 768px) {
        .notification {
            right: 10px;
            left: 10px;
            max-width: none;
        }
    }
`;
document.head.appendChild(notificationStyles);
