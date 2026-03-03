# FUN-CHAT

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add

**User Roles:**
- Regular User (default)
- Host (can create and manage rooms)
- Host Admin (manages multiple hosts, can assign Host role)
- Agency (manages a group of hosts/users, revenue tracking)
- Admin (platform superadmin)

**Authentication:**
- Register/Login with username, display name, gender, profile photo
- Role-based access (User, Host, Host Admin, Agency, Admin)

**Diamond & Bean Economy:**
- Diamonds: virtual currency purchased by users
- 100 Diamonds = 10 INR (Indian Rupee)
- Users can recharge diamonds (any amount, multiples of 100)
- Recharge via UPI: agencycybr@ptyes (display UPI ID and amount, manual confirmation)
- Gift diamonds to others in rooms or inbox
- Every 4 diamonds received = 1 Bean for the receiver
- Beans can be withdrawn (tracked, not auto-paid)
- Diamond balance and Bean balance per user

**Chat Rooms:**
- Create rooms (Host/Host Admin/Agency role)
- Room types: public, private
- Room members list
- Room admin (host) can manage members: kick, mute, invite
- Voice chat UI (simulated, push-to-talk indicator, no actual WebRTC)
- Text messaging in room
- Send gifts (diamonds) to host/users in room
- Watch party: room host can share a YouTube/video URL for group watch (embed player)
- Built-in mini-games in room: Ludo (simple board UI), Greedy (dice game), Snake (classic snake game)

**Inbox / Private Messages:**
- 1-on-1 private messaging between users
- Messages are private, visible only to sender and receiver
- Inbox list with unread count

**Gifting System:**
- Gift panel with gift items (Rose, Heart, Crown, etc.) each costing X diamonds
- Send gift in room or DM
- Gift animation shown on send
- Receiver's bean balance updates (diamonds received / 4 = beans)

**Recharge Flow:**
- User selects diamond pack (100, 500, 1000, 5000 diamonds)
- Shows UPI ID: agencycybr@ptyes and amount in INR
- User submits UTR/transaction reference
- Admin approves recharge and credits diamonds

**Agency Dashboard:**
- Agency can view their managed hosts
- Revenue from gifts under their agency
- Bean/Diamond stats

**Host Dashboard:**
- Earnings (beans received from gifts)
- Room management

**Admin Panel:**
- Approve recharge requests
- Manage user roles
- View platform stats

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

1. **Backend (Motoko):**
   - User management: register, login, profile, roles (User/Host/HostAdmin/Agency/Admin)
   - Diamond & Bean ledger per user
   - Recharge requests (create, approve by admin)
   - Gift transactions (send gift, deduct diamonds from sender, add beans to receiver at 4:1 ratio)
   - Chat rooms: create, join, leave, list members, messages
   - Private inbox messages
   - Room games state (basic Ludo, Snake, Greedy)
   - Watch party URL per room

2. **Frontend (React):**
   - Auth screens: Login, Register
   - Home/Discover: list of active rooms
   - Room detail: voice chat UI, chat messages, gift panel, member list, watch party embed, mini-games tab
   - Inbox: private message list and thread
   - Profile: balance (diamonds/beans), recharge button, role badge
   - Recharge modal: pick pack, show UPI, submit UTR
   - Admin panel: approve recharges, manage roles
   - Agency dashboard
   - Host dashboard
   - Navigation: bottom nav bar (Home, Rooms, Inbox, Profile)
