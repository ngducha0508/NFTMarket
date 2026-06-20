#!/bin/bash
BASE=~/polygon/fontend

# ===== index.html =====
cat > $BASE/index.html << 'EOF'
<!doctype html>
<html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>DApp Do An — NFT Marketplace</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
EOF

# ===== vite.config.js =====
cat > $BASE/vite.config.js << 'EOF'
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0", port: 5173 },
})
EOF

# ===== src/main.jsx =====
cat > $BASE/src/main.jsx << 'EOF'
import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "./index.css"
import App from "./App.jsx"
createRoot(document.getElementById("root")).render(
  <StrictMode><App /></StrictMode>
)
EOF

# ===== src/index.css =====
cat > $BASE/src/index.css << 'EOF'
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#0d0d0f;--bg2:#15151a;--bg3:#1e1e26;
  --border:rgba(255,255,255,0.07);--border2:rgba(255,255,255,0.14);
  --text:#f0eff4;--text2:#9b99a8;
  --accent:#f5c842;--accent2:#e8a020;
  --purple:#7b61ff;--radius:16px;
}
body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif;min-height:100vh;-webkit-font-smoothing:antialiased;}
#root{min-height:100vh;}
a{color:inherit;}
input,textarea,button{font-family:'DM Sans',sans-serif;}
::-webkit-scrollbar{width:6px;}
::-webkit-scrollbar-track{background:var(--bg);}
::-webkit-scrollbar-thumb{background:var(--bg3);border-radius:3px;}
EOF

# ===== components/Navbar.css =====
cat > $BASE/src/components/Navbar.css << 'EOF'
.navbar{display:flex;align-items:center;justify-content:space-between;padding:18px 48px;border-bottom:1px solid var(--border);position:sticky;top:0;background:var(--bg);z-index:100;}
.logo{font-family:'Syne',sans-serif;font-size:20px;font-weight:700;color:var(--text);text-decoration:none;}
.nav-left{display:flex;align-items:center;gap:40px;}
.nav-links{display:flex;gap:28px;}
.nav-links a{color:var(--text2);text-decoration:none;font-size:14px;font-weight:500;transition:color .2s;position:relative;padding-bottom:2px;}
.nav-links a:hover,.nav-links a.active{color:var(--text);}
.nav-links a.active::after{content:'';position:absolute;bottom:-2px;left:0;right:0;height:2px;background:var(--accent);border-radius:2px;}
.nav-right{display:flex;gap:12px;align-items:center;}
.wallet-info{display:flex;align-items:center;gap:10px;}
.addr-badge{background:var(--bg3);border:1px solid var(--border2);border-radius:100px;padding:7px 16px;font-size:13px;color:var(--text2);font-family:monospace;}
.btn-connect{background:var(--accent);color:#0d0d0f;border:none;border-radius:100px;padding:10px 22px;font-size:14px;font-weight:600;cursor:pointer;transition:all .2s;}
.btn-connect:hover:not(:disabled){background:var(--accent2);transform:translateY(-1px);}
.btn-connect:disabled{opacity:.6;cursor:not-allowed;}
.btn-disconnect{background:transparent;border:1px solid var(--border2);border-radius:100px;padding:7px 16px;font-size:13px;color:var(--text2);cursor:pointer;transition:all .2s;}
.btn-disconnect:hover{border-color:#e24b4a;color:#e24b4a;}
EOF

# ===== components/NFTCard.css =====
cat > $BASE/src/components/NFTCard.css << 'EOF'
.nft-card{background:var(--bg2);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:transform .25s,border-color .25s;}
.nft-card:hover{transform:translateY(-6px);border-color:var(--border2);}
.card-image-wrap{display:block;position:relative;aspect-ratio:1;overflow:hidden;text-decoration:none;}
.card-image{width:100%;height:100%;object-fit:cover;transition:transform .3s;}
.nft-card:hover .card-image{transform:scale(1.04);}
.card-placeholder{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-size:32px;font-weight:800;color:rgba(255,255,255,.8);}
.card-overlay{position:absolute;inset:0;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .2s;color:white;font-size:14px;font-weight:500;}
.card-image-wrap:hover .card-overlay{opacity:1;}
.card-body{padding:16px;}
.card-header{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:4px;}
.card-name{font-family:'Syne',sans-serif;font-weight:700;font-size:15px;color:var(--text);}
.card-id{font-size:12px;color:var(--text2);background:var(--bg3);padding:2px 8px;border-radius:100px;}
.card-seller{font-size:12px;color:var(--text2);font-family:monospace;margin-bottom:14px;}
.card-footer{display:flex;justify-content:space-between;align-items:flex-end;}
.price-block{display:flex;flex-direction:column;gap:2px;}
.price-label{font-size:11px;color:var(--text2);text-transform:uppercase;letter-spacing:.5px;}
.price-value{font-family:'Syne',sans-serif;font-size:16px;font-weight:700;color:var(--accent);}
.btn-buy{background:var(--accent);color:#0d0d0f;border:none;border-radius:100px;padding:8px 18px;font-size:13px;font-weight:600;cursor:pointer;transition:all .2s;}
.btn-buy:hover{background:var(--accent2);transform:translateY(-1px);}
.card-time{font-size:11px;color:var(--text2);margin-top:10px;}
EOF

# ===== components/Toast.css =====
cat > $BASE/src/components/Toast.css << 'EOF'
.toast-container{position:fixed;bottom:24px;right:24px;z-index:9999;display:flex;flex-direction:column;gap:10px;max-width:360px;}
.toast{display:flex;align-items:center;gap:10px;padding:14px 16px;border-radius:12px;font-size:14px;animation:slideIn .2s ease;}
@keyframes slideIn{from{transform:translateX(100%);opacity:0}to{transform:translateX(0);opacity:1}}
.toast-loading{background:#1e2a3a;border:1px solid rgba(55,138,221,.4);color:#85b7eb;}
.toast-success{background:#0f2a1e;border:1px solid rgba(29,158,117,.4);color:#5dcaa5;}
.toast-error{background:#2a0f0f;border:1px solid rgba(226,75,74,.4);color:#f09595;}
.toast-icon{flex-shrink:0;font-size:16px;}
.toast-msg{flex:1;}
.toast-close{background:none;border:none;color:inherit;cursor:pointer;font-size:18px;opacity:.7;padding:0 4px;}
.toast-close:hover{opacity:1;}
.spinner-sm{display:inline-block;width:14px;height:14px;border:2px solid rgba(255,255,255,.2);border-top-color:#85b7eb;border-radius:50%;animation:spin .7s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
EOF

# ===== pages/Home.css =====
cat > $BASE/src/pages/Home.css << 'EOF'
.home{padding:0 48px;}
.hero{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center;padding:70px 0 60px;}
.hero-text h1{font-family:'Syne',sans-serif;font-size:56px;font-weight:800;line-height:1.1;margin-bottom:20px;letter-spacing:-1px;}
.highlight{color:var(--accent);}
.hero-text p{color:var(--text2);font-size:16px;line-height:1.6;margin-bottom:32px;max-width:340px;}
.btn-hero{background:var(--accent);color:#0d0d0f;border:none;border-radius:100px;padding:14px 32px;font-size:15px;font-weight:600;cursor:pointer;transition:all .2s;}
.btn-hero:hover{background:var(--accent2);transform:translateY(-2px);}
.hero-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
.hc{border-radius:16px;aspect-ratio:1;}
.hc.c1{background:linear-gradient(135deg,#3d1c8a,#7b61ff);}
.hc.c2{background:linear-gradient(135deg,#1a3a6b,#378add);grid-row:span 2;aspect-ratio:auto;}
.hc.c3{background:linear-gradient(135deg,#2d1040,#9b4dca);}
.hc.c4{background:linear-gradient(135deg,#0f3d2e,#1d9e75);grid-column:span 2;aspect-ratio:3/1;}
.marketplace{padding:0 0 80px;}
.section-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;flex-wrap:wrap;gap:16px;}
.section-header h2{font-family:'Syne',sans-serif;font-size:28px;font-weight:700;}
.filters{display:flex;gap:8px;flex-wrap:wrap;}
.filter-btn{padding:7px 16px;border-radius:100px;border:1px solid var(--border2);background:transparent;color:var(--text2);font-size:13px;cursor:pointer;transition:all .2s;}
.filter-btn.active{background:var(--accent);color:#0d0d0f;border-color:var(--accent);font-weight:600;}
.filter-btn:not(.active):hover{color:var(--text);}
.nft-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px;}
.loading-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px;}
.skeleton-card{height:320px;border-radius:16px;background:var(--bg2);animation:pulse 1.5s ease-in-out infinite;}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.empty-state{text-align:center;padding:80px 0;}
.empty-state p{font-size:18px;color:var(--text2);margin-bottom:8px;}
.empty-sub{font-size:14px;}
@media(max-width:768px){.home{padding:0 20px;}.hero{grid-template-columns:1fr;padding:40px 0;}.hero-text h1{font-size:38px;}}
EOF

# ===== pages/Create.css =====
cat > $BASE/src/pages/Create.css << 'EOF'
.create-page{padding:40px 48px 80px;max-width:1100px;margin:0 auto;}
.create-header{margin-bottom:40px;}
.create-header h1{font-family:'Syne',sans-serif;font-size:36px;font-weight:800;margin-bottom:8px;}
.create-header p{color:var(--text2);font-size:15px;}
.create-layout{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start;}
.create-left h3{font-family:'Syne',sans-serif;font-size:20px;font-weight:700;margin-bottom:6px;}
.upload-hint{font-size:12px;color:var(--text2);margin-bottom:20px;}
.upload-zone{border:2px dashed var(--border2);border-radius:16px;padding:60px 20px;text-align:center;cursor:pointer;transition:border-color .2s,background .2s;min-height:240px;display:flex;flex-direction:column;align-items:center;justify-content:center;}
.upload-zone:hover{border-color:var(--accent);background:rgba(245,200,66,.04);}
.upload-zone.has-preview{padding:0;overflow:hidden;}
.upload-icon{font-size:48px;margin-bottom:12px;opacity:.5;}
.upload-zone p{color:var(--text2);font-size:15px;}
.upload-sub{font-size:13px!important;margin-top:6px;}
.upload-preview{width:100%;height:100%;object-fit:cover;max-height:320px;}
.btn-change{margin-top:10px;background:transparent;border:1px solid var(--border2);color:var(--text2);border-radius:8px;padding:8px 16px;font-size:13px;cursor:pointer;transition:all .2s;}
.btn-change:hover{border-color:var(--accent);color:var(--accent);}
.form-group{display:flex;flex-direction:column;gap:8px;margin-bottom:20px;}
.form-group label{font-size:13px;font-weight:500;color:var(--text2);text-transform:uppercase;letter-spacing:.5px;}
.form-group input,.form-group textarea{background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:12px 16px;color:var(--text);font-size:14px;outline:none;transition:border-color .2s;resize:none;}
.form-group input:focus,.form-group textarea:focus{border-color:var(--accent);}
.hint{font-size:11px;color:var(--text2);}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;}
.checkbox-row{display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:24px;font-size:14px;color:var(--text2);}
.checkbox-row input{width:16px;height:16px;accent-color:var(--accent);cursor:pointer;}
.btn-upload{width:100%;background:var(--accent);color:#0d0d0f;border:none;border-radius:100px;padding:16px;font-family:'Syne',sans-serif;font-size:16px;font-weight:700;cursor:pointer;transition:all .2s;}
.btn-upload:hover:not(:disabled){background:var(--accent2);transform:translateY(-2px);}
.btn-upload:disabled{opacity:.5;cursor:not-allowed;}
.success-screen{text-align:center;padding:100px 0;display:flex;flex-direction:column;align-items:center;gap:16px;}
.success-icon{font-size:72px;}
.success-screen h2{font-family:'Syne',sans-serif;font-size:32px;font-weight:700;}
.success-screen p{color:var(--text2);font-size:16px;}
.success-actions{display:flex;gap:12px;margin-top:16px;}
.btn-primary{background:var(--accent);color:#0d0d0f;border-radius:100px;padding:12px 28px;font-weight:600;text-decoration:none;font-size:15px;}
.btn-secondary{background:transparent;border:1px solid var(--border2);color:var(--text);border-radius:100px;padding:12px 28px;font-size:15px;text-decoration:none;}
@media(max-width:768px){.create-page{padding:24px 20px;}.create-layout{grid-template-columns:1fr;}.form-row{grid-template-columns:1fr;}}
EOF

# ===== pages/NFTDetail.css =====
cat > $BASE/src/pages/NFTDetail.css << 'EOF'
.detail-page{padding:40px 48px 80px;max-width:1100px;margin:0 auto;}
.detail-layout{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:start;}
.detail-image-wrap{border-radius:20px;overflow:hidden;border:1px solid var(--border);aspect-ratio:1;}
.detail-image{width:100%;height:100%;object-fit:cover;}
.detail-placeholder{width:100%;height:100%;background:linear-gradient(135deg,#3d1c8a,#7b61ff);display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-size:48px;font-weight:800;color:white;min-height:400px;}
.detail-tags{display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;}
.tag{padding:4px 12px;border-radius:100px;background:var(--bg3);border:1px solid var(--border2);font-size:12px;color:var(--text2);}
.tag-green{border-color:rgba(29,158,117,.5);color:#5dcaa5;background:rgba(29,158,117,.1);}
.detail-name{font-family:'Syne',sans-serif;font-size:36px;font-weight:800;margin-bottom:6px;}
.detail-id{font-size:14px;color:var(--text2);margin-bottom:16px;}
.detail-desc{color:var(--text2);font-size:15px;line-height:1.6;margin-bottom:24px;}
.detail-meta{display:flex;flex-direction:column;gap:12px;margin-bottom:28px;padding:20px;background:var(--bg2);border-radius:12px;border:1px solid var(--border);}
.meta-item{display:flex;justify-content:space-between;align-items:center;}
.meta-label{font-size:13px;color:var(--text2);}
.meta-value{font-size:13px;font-weight:500;color:var(--text);}
.meta-value[href]{color:var(--accent);text-decoration:none;}
.meta-value[href]:hover{text-decoration:underline;}
.price-box{background:var(--bg2);border:1px solid var(--border);border-radius:16px;padding:24px;margin-bottom:24px;}
.price-label{font-size:12px;color:var(--text2);text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px;}
.price-big{font-family:'Syne',sans-serif;font-size:32px;font-weight:800;color:var(--accent);margin-bottom:20px;}
.btn-action{background:var(--accent);color:#0d0d0f;border:none;border-radius:100px;padding:12px 28px;font-size:15px;font-weight:600;cursor:pointer;transition:all .2s;}
.btn-action:hover:not(:disabled){background:var(--accent2);transform:translateY(-1px);}
.btn-action:disabled{opacity:.5;cursor:not-allowed;}
.btn-buy-big{width:100%;padding:16px;font-size:16px;}
.btn-danger{background:transparent;border:1px solid #e24b4a;color:#e24b4a;}
.btn-danger:hover{background:rgba(226,75,74,.1);}
.connect-hint{font-size:14px;color:var(--text2);}
.owner-actions{margin-bottom:24px;}
.tabs{display:flex;gap:8px;margin-bottom:20px;}
.tab{padding:8px 20px;border-radius:100px;border:1px solid var(--border2);background:transparent;color:var(--text2);font-size:14px;cursor:pointer;transition:all .2s;}
.tab.active{background:var(--accent);color:#0d0d0f;border-color:var(--accent);font-weight:600;}
.sell-panel{background:var(--bg2);border:1px solid var(--border);border-radius:16px;padding:24px;}
.sell-title{font-family:'Syne',sans-serif;font-size:18px;font-weight:700;margin-bottom:20px;}
.form-group{display:flex;flex-direction:column;gap:8px;margin-bottom:16px;}
.form-group label{font-size:13px;color:var(--text2);font-weight:500;text-transform:uppercase;letter-spacing:.5px;}
.form-group input{background:var(--bg3);border:1px solid var(--border2);border-radius:10px;padding:12px 16px;color:var(--text);font-size:14px;outline:none;transition:border-color .2s;}
.form-group input:focus{border-color:var(--accent);}
.sell-btns{display:flex;gap:10px;flex-wrap:wrap;}
.scan-link{font-size:13px;color:var(--text2);text-decoration:none;}
.scan-link:hover{color:var(--accent);}
.detail-loading{display:flex;justify-content:center;align-items:center;min-height:400px;}
.spinner-lg{width:40px;height:40px;border:3px solid rgba(255,255,255,.1);border-top-color:var(--accent);border-radius:50%;animation:spin .8s linear infinite;}
@keyframes spin{to{transform:rotate(360deg)}}
@media(max-width:768px){.detail-page{padding:24px 20px;}.detail-layout{grid-template-columns:1fr;}.detail-name{font-size:28px;}}
EOF

# ===== pages/Profile.css =====
cat > $BASE/src/pages/Profile.css << 'EOF'
.profile-page{padding:40px 48px 80px;max-width:1100px;margin:0 auto;}
.profile-header{display:flex;align-items:center;gap:24px;margin-bottom:40px;padding:32px;background:var(--bg2);border:1px solid var(--border);border-radius:20px;}
.profile-avatar{width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,#3d1c8a,#7b61ff);display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-size:24px;font-weight:800;flex-shrink:0;}
.profile-addr{font-family:'Syne',sans-serif;font-size:24px;font-weight:700;margin-bottom:4px;}
.profile-sub{font-size:13px;color:var(--text2);}
.profile-stats{margin-left:auto;display:flex;gap:32px;}
.stat{display:flex;flex-direction:column;align-items:center;gap:4px;}
.stat-num{font-family:'Syne',sans-serif;font-size:28px;font-weight:800;color:var(--accent);}
.stat-label{font-size:12px;color:var(--text2);}
.profile-tabs{display:flex;gap:8px;margin-bottom:28px;align-items:center;flex-wrap:wrap;border-bottom:1px solid var(--border);padding-bottom:16px;}
.ptab{padding:7px 18px;border-radius:100px;border:1px solid var(--border2);background:transparent;color:var(--text2);font-size:13px;cursor:pointer;transition:all .2s;}
.ptab.active{background:var(--accent);color:#0d0d0f;border-color:var(--accent);font-weight:600;}
.ptab:not(.active):hover{color:var(--text);}
.ptab-sort{margin-left:auto;font-size:13px;color:var(--text2);cursor:pointer;}
.profile-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;}
.profile-card{text-decoration:none;background:var(--bg2);border:1px solid var(--border);border-radius:16px;overflow:hidden;transition:all .25s;}
.profile-card:hover{transform:translateY(-5px);border-color:var(--border2);}
.pcard-img{width:100%;aspect-ratio:1;object-fit:cover;display:block;}
.pcard-placeholder{aspect-ratio:1;display:flex;align-items:center;justify-content:center;font-family:'Syne',sans-serif;font-size:24px;font-weight:800;color:rgba(255,255,255,.8);}
.pcard-body{padding:14px;}
.pcard-name{font-family:'Syne',sans-serif;font-size:14px;font-weight:700;color:var(--text);margin-bottom:4px;}
.pcard-id{font-size:12px;color:var(--text2);}
.pcard-price{font-size:13px;color:var(--accent);font-weight:600;}
.loading-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:16px;}
.skeleton-card{height:260px;border-radius:16px;background:var(--bg2);animation:pulse 1.5s ease-in-out infinite;}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.empty-state{text-align:center;padding:80px 0;}
.empty-state p{font-size:16px;color:var(--text2);margin-bottom:20px;}
.btn-create{display:inline-block;background:var(--accent);color:#0d0d0f;padding:12px 28px;border-radius:100px;font-weight:600;text-decoration:none;font-size:15px;}
@media(max-width:768px){.profile-page{padding:24px 20px;}.profile-header{flex-wrap:wrap;}.profile-stats{margin-left:0;}}
EOF

# ===== .env =====
cat > $BASE/.env << 'EOF'
VITE_NFT_ADDRESS=0x4FeFccbA5216bCF6a670089271ADe61e6b09596E
VITE_MARKETPLACE_ADDRESS=REPLACE_AFTER_DEPLOY
VITE_PINATA_API_KEY=your_pinata_api_key
VITE_PINATA_SECRET=your_pinata_secret
EOF

echo "✅ Done! Tất cả file đã được tạo."
