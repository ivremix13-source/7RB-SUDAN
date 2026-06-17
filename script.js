// كود قيادة القائد الأعلى المستقل والثابت في الحصن
const MASTER_LEADER_CODE = "707090"; 
let selectedTargetMember = null;

document.addEventListener("DOMContentLoaded", () => {
    initPreloader();
    checkSavedLogin(); 
    initGateNavigation();
    initBottomNavigation();
    initSubViewNavigation();
    initChallengeTabs();
    initGlobalSocialModal(); // تشغيل بوابة التواصل الشاملة
});

function initPreloader() {
    const preloader = document.getElementById("preloader");
    const mainContainer = document.getElementById("main-container");
    setTimeout(() => {
        preloader.style.opacity = "0";
        preloader.style.visibility = "hidden";
        mainContainer.classList.remove("hidden");
    }, 2200);
}

// تشغيل نظام فتح وإغلاق واجهة طرق التواصل الموحدة
function initGlobalSocialModal() {
    const triggers = document.querySelectorAll(".open-social-trigger");
    const modal = document.getElementById("globalSocialModal");
    const closeBtn = document.getElementById("closeSocialModalBtn");

    triggers.forEach(element => {
        element.addEventListener("click", (e) => {
            e.preventDefault();
            modal.classList.add("active");
        });
    });

    closeBtn.addEventListener("click", () => {
        modal.classList.remove("active");
    });

    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.classList.remove("active");
        }
    });
}

function showKingdomAlert(message, isError = false) {
    const alertBox = document.getElementById("custom-alert");
    const alertText = document.getElementById("alert-message");
    const border = alertBox.querySelector(".alert-border");

    border.style.background = isError ? "#c0392b" : "linear-gradient(90deg, #801313, #dfb76c)";
    alertText.innerText = message;
    
    alertBox.classList.remove("hidden");
    setTimeout(() => alertBox.classList.add("alert-show"), 50);

    setTimeout(() => {
        alertBox.classList.remove("alert-show");
        setTimeout(() => alertBox.classList.add("hidden"), 500);
    }, 3500);
}

function checkSavedLogin() {
    const savedUser = localStorage.getItem("currentKingdomUser");
    if (savedUser) {
        const user = JSON.parse(savedUser);
        let isCodeValid = false;
        
        if (user.code === MASTER_LEADER_CODE) {
            isCodeValid = true;
        } else {
            let dynamicCodes = JSON.parse(localStorage.getItem("generatedKingdomCodes")) || [];
            isCodeValid = dynamicCodes.some(c => c.code === user.code);
        }

        if (isCodeValid) {
            document.getElementById("gate-screen").classList.add("hidden");
            document.getElementById("main-app-screen").classList.remove("hidden");
            setupRolePermissions(user.role);
            renderRoster();
            checkMailBadge();
        } else {
            localStorage.removeItem("currentKingdomUser");
        }
    }
}

function initGateNavigation() {
    const btnFamily = document.getElementById("btn-family");
    const btnJoin = document.getElementById("btn-join");
    const gateOptions = document.getElementById("gate-options");
    const familyForm = document.getElementById("family-form");
    const joinLinks = document.getElementById("join-links");
    const btnBackGate = document.getElementById("btn-back-gate");
    const btnBackGate2 = document.getElementById("btn-back-gate2");
    const btnSubmitLogin = document.getElementById("btn-submit-login");

    btnFamily.addEventListener("click", () => { gateOptions.classList.add("hidden"); familyForm.classList.remove("hidden"); });
    btnJoin.addEventListener("click", () => { gateOptions.classList.add("hidden"); joinLinks.classList.remove("hidden"); });
    btnBackGate.addEventListener("click", () => { familyForm.classList.add("hidden"); gateOptions.classList.remove("hidden"); });
    btnBackGate2.addEventListener("click", () => { joinLinks.classList.add("hidden"); gateOptions.classList.remove("hidden"); });

    btnSubmitLogin.addEventListener("click", () => {
        const nameInput = document.getElementById("member-name").value.trim();
        const idInput = document.getElementById("member-id").value.trim();
        const codeInput = document.getElementById("member-code").value.trim();

        if (!nameInput || !idInput || !codeInput) {
            showKingdomAlert("⚠️ حقل ناقص: يرجى ملء كافة الأوراق لتخطي الحراس الأولين.", true);
            return;
        }

        let detectedRole = null;
        if (codeInput === MASTER_LEADER_CODE) {
            detectedRole = "القائد الأعلى";
        } else {
            let dynamicCodes = JSON.parse(localStorage.getItem("generatedKingdomCodes")) || [];
            let matchCode = dynamicCodes.find(c => c.code === codeInput);
            if (matchCode) { detectedRole = matchCode.role; }
        }

        if (detectedRole) {
            const activeUser = { name: nameInput, gameId: idInput, code: codeInput, role: detectedRole };
            localStorage.setItem("currentKingdomUser", JSON.stringify(activeUser));

            let kingdomRoster = JSON.parse(localStorage.getItem("kingdomActiveRoster")) || [];
            if (!kingdomRoster.some(m => m.gameId === idInput)) {
                kingdomRoster.push(activeUser);
                localStorage.setItem("kingdomActiveRoster", JSON.stringify(kingdomRoster));
            }

            showKingdomAlert(`⚔️ تم توثيق هويتك العسكرية برتبة: [ ${detectedRole} ]`);
            document.getElementById("gate-screen").classList.add("hidden");
            document.getElementById("main-app-screen").classList.remove("hidden");
            setupRolePermissions(detectedRole);
            renderRoster();
        } else {
            showKingdomAlert("❌ الكود المدخل غير مسجل بسجلات الحصن أو تم تجريد رتبتك سابقاً!", true);
        }
    });
}

function initSubViewNavigation() {
    const cards = document.querySelectorAll(".clickable-card");
    const backButtons = document.querySelectorAll(".btn-back-royal-sub");

    cards.forEach(card => {
        card.addEventListener("click", () => {
            const targetSubId = card.getAttribute("data-target-sub");
            document.getElementById("view-home").classList.add("hidden");
            document.getElementById(targetSubId).classList.remove("hidden");
        });
    });

    backButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            btn.parentElement.classList.add("hidden");
            document.getElementById("view-home").classList.remove("hidden");
        });
    });
}

function initBottomNavigation() {
    const navItems = document.querySelectorAll(".nav-item-royal");
    const subViews = document.querySelectorAll(".sub-view");

    navItems.forEach(item => {
        item.addEventListener("click", () => {
            const targetViewId = item.getAttribute("data-target");

            document.getElementById("sub-view-training").classList.add("hidden");
            document.getElementById("sub-view-tournaments").classList.add("hidden");
            document.getElementById("sub-view-about").classList.add("hidden");

            navItems.forEach(nav => nav.classList.remove("active-nav"));
            subViews.forEach(view => view.classList.add("hidden"));

            item.classList.add("active-nav");
            document.getElementById(targetViewId).classList.remove("hidden");
            
            const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser")) || {};
            if(targetViewId === "view-admin") { renderAdminScreen(currentUser); }
            if(targetViewId === "view-mailbox") { renderMailbox(); }
            if(targetViewId === "view-challenges") { renderRoster(); }
        });
    });
}

function renderAdminScreen(user) {
    const container = document.getElementById("admin-restricted-content");
    if (user.role === "القائد الأعلى" || user.role === "زعيم" || user.role === "نائب قائد") {
        container.innerHTML = `
            <div class="admin-luxury-wrapper fade-in">
                
                <div class="admin-card-section">
                    <div class="card-image-bg bg-img-admin-codes"></div>
                    <div class="admin-section-header-bg">
                        <h3><i class="fa-solid fa-key"></i> مصنع الأكواد العسكرية المشفرة</h3>
                    </div>
                    <div class="admin-section-body">
                        <div class="admin-controls-row">
                            <select id="select-role">
                                <option value="زعيم">رتبة: زعيم المملكة</option>
                                <option value="نائب قائد">رتبة: نائب القائد</option>
                                <option value="عضو">رتبة: مقاتل / عضو عادي</option>
                            </select>
                            <button id="btn-generate-code" class="btn-gold-submit" style="width:140px;" onclick="generateNewCode()">توليد كود</button>
                        </div>
                        <div id="generated-code-display" class="code-output-box hidden">
                            الكود المشفر: <span id="new-code-val" style="color:#fff; font-weight:bold;"></span> | الممنوح لـ: <span id="new-code-role" style="color:var(--gold)"></span>
                        </div>
                    </div>
                </div>

                <div class="admin-card-section">
                    <div class="card-image-bg bg-img-admin-kick"></div>
                    <div class="admin-section-header-bg">
                        <h3><i class="fa-solid fa-gavel"></i> ديوان المحاسبة وتطهير الحصن</h3>
                    </div>
                    <div class="admin-section-body">
                        <div class="table-container-royal">
                            <table class="royal-table">
                                <thead>
                                    <tr><th>الاسم الحربي</th><th>ID اللاعب</th><th>الرتبة</th><th>الإجراء الصارم</th></tr>
                                </thead>
                                <tbody id="admin-members-table"></tbody>
                            </table>
                        </div>
                    </div>
                </div>

            </div>
        `;
        renderAdminTable();
    } else {
        container.innerHTML = `
            <div class="member-profile-card-royal fade-in">
                <div class="profile-avatar-icon">🐺</div>
                <h2>ديوان المحاربين الحلفاء</h2>
                <div class="profile-role-badge-royal">رتبتك الحالية: ${user.role}</div>
                <div class="profile-data-lines" style="text-align: right; margin-top: 25px; background:rgba(0,0,0,0.4); padding:15px; border-radius:4px;">
                    <p style="margin-bottom: 10px; color:#fff">👤 <b>الاسم الشخصي:</b> ${user.name}</p>
                    <p style="color:#fff">🆔 <b>الآي دي المعمد:</b> ${user.gameId}</p>
                </div>
            </div>
        `;
    }
}

function setupRolePermissions(role) {
    const actionContainer1 = document.getElementById("clan-action-container-1");
    const actionContainer2 = document.getElementById("clan-action-container-2");
    if (role === "القائد الأعلى" || role === "زعيم") {
        const adminButtonsHTML = `
            <button class="btn-mail-accept" style="font-size:0.85rem;" onclick="showKingdomAlert('جاري فتح بوابات غرف التنسيق عبر واتساب...')">تنسيق معركة 🟢</button>
        `;
        if(actionContainer1) actionContainer1.innerHTML = adminButtonsHTML;
        if(actionContainer2) actionContainer2.innerHTML = adminButtonsHTML;
    } else {
        const memberButtonsHTML = `<button class="btn-challenge-action-royal" style="font-size:0.85rem;" onclick="showKingdomAlert('تم رفع طلب الحرب لمكتب المسؤولين للبت فيه!')">اقتراح تحدي ⚔️</button>`;
        if(actionContainer1) actionContainer1.innerHTML = memberButtonsHTML;
        if(actionContainer2) actionContainer2.innerHTML = memberButtonsHTML;
    }
}

function initChallengeTabs() {
    const tabInternal = document.getElementById("tab-internal");
    const tabExternal = document.getElementById("tab-external");
    const boxInternal = document.getElementById("box-internal-challenges");
    const boxExternal = document.getElementById("box-external-challenges");

    tabInternal.addEventListener("click", () => {
        tabInternal.classList.add("active-tab"); tabExternal.classList.remove("active-tab");
        boxInternal.classList.remove("hidden"); boxExternal.classList.add("hidden");
    });
    tabExternal.addEventListener("click", () => {
        tabExternal.classList.add("active-tab"); tabInternal.classList.remove("active-tab");
        boxExternal.classList.remove("hidden"); boxInternal.classList.add("hidden");
    });

    document.getElementById("btn-close-modal").addEventListener("click", () => { document.getElementById("challenge-modal").classList.add("hidden"); });

    document.getElementById("btn-send-challenge").addEventListener("click", () => {
        const comment = document.getElementById("challenge-comment").value.trim();
        const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser"));

        if(!comment) { showKingdomAlert("يرجى كتابة شروط المعركة أولاً لرفع الوعيد!", true); return; }

        let allChallenges = JSON.parse(localStorage.getItem("kingdomMailboxChallenges")) || [];
        allChallenges.push({
            id: Date.now(),
            senderName: currentUser.name,
            senderId: currentUser.gameId,
            targetId: selectedTargetMember.gameId, 
            comment: comment,
            status: "معلق ⏳",
            type: "challenge"
        });

        localStorage.setItem("kingdomMailboxChallenges", JSON.stringify(allChallenges));
        showKingdomAlert("⚔️ تم إلقاء التحدي بصندوق بريد خصمك بنجاح!");
        document.getElementById("challenge-modal").classList.add("hidden");
        document.getElementById("challenge-comment").value = "";
    });

    document.getElementById("search-member").addEventListener("input", (e) => { renderRoster(e.target.value.trim()); });
}

function renderRoster(searchQuery = "") {
    const rosterList = document.getElementById("roster-list");
    if(!rosterList) return;
    let kingdomRoster = JSON.parse(localStorage.getItem("kingdomActiveRoster")) || [];
    const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser")) || {};

    rosterList.innerHTML = "";
    let filtered = kingdomRoster.filter(m => m.gameId !== currentUser.gameId);
    if(searchQuery) { filtered = filtered.filter(m => m.name.includes(searchQuery)); }

    if(filtered.length === 0) {
        rosterList.innerHTML = `<p style="color: var(--text-gray); grid-column: 1/-1; text-align:center; padding:20px;">لا يوجد محاربون بهذه التسمية داخل الحصن.</p>`;
        return;
    }

    filtered.forEach(member => {
        const card = document.createElement("div");
        card.className = "member-card-royal fade-in";
        card.innerHTML = `
            <span class="status-dot-green"></span>
            <h4>${member.name}</h4>
            <p>ID: ${member.gameId}</p>
            <p style="color: var(--gold); font-size: 0.85rem; font-weight:bold;">[ ${member.role} ]</p>
            <button class="btn-challenge-action-royal" onclick="openChallengeModal('${member.gameId}')">مبارزة عائلية ⚔️</button>
        `;
        rosterList.appendChild(card);
    });
}

window.openChallengeModal = function(memberId) {
    let kingdomRoster = JSON.parse(localStorage.getItem("kingdomActiveRoster")) || [];
    selectedTargetMember = kingdomRoster.find(m => m.gameId === memberId);
    if(selectedTargetMember) {
        document.getElementById("target-name-display").innerText = selectedTargetMember.name;
        document.getElementById("challenge-modal").classList.remove("hidden");
    }
}

function renderMailbox() {
    const mailboxList = document.getElementById("mailbox-list");
    if(!mailboxList) return;
    const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser")) || {};
    let allChallenges = JSON.parse(localStorage.getItem("kingdomMailboxChallenges")) || [];

    mailboxList.innerHTML = "";
    // الفلترة الدقيقة لضمان استقبال الرسائل الموجهة للمستخدم أو التعميمات العامة فقط
    let myMails = allChallenges.filter(c => c.targetId === currentUser.gameId || c.targetId === "ALL_MEMBERS");

    if(myMails.length === 0) {
        mailboxList.innerHTML = `<p style="color: var(--text-gray); text-align:center; padding:30px;">صندوق بريدك الحربي فارغ تماماً من أي بلاغات.</p>`;
        checkMailBadge();
        return;
    }

    myMails.reverse().forEach(mail => {
        const card = document.createElement("div");
        if (mail.type === "system_alert") {
            card.className = "mail-card-royal system-card-alert-royal fade-in";
            card.innerHTML = `
                <div class="mail-header-row"><span style="color:#e74c3c; font-weight:bold;"><i class="fa-solid fa-triangle-exclamation"></i> بلاغ عسكري عام صادر عن العرش</span></div>
                <div class="mail-comment-box" style="color:#ffccd2; border-right:2px solid #e74c3c;">${mail.comment}</div>
            `;
        } else {
            card.className = "mail-card-royal fade-in";
            card.innerHTML = `
                <div class="mail-header-row"><span>تحدي قتالي من: <b>${mail.senderName}</b></span><span style="color: var(--gold)">${mail.status}</span></div>
                <div class="mail-comment-box">"${mail.comment}"</div>
                ${mail.status === "معلق ⏳" ? `
                    <div class="mail-action-buttons-row">
                        <button class="btn-mail-accept" onclick="replyChallenge(${mail.id}, 'مقبول 🔥')">قبول التحدي</button>
                        <button class="btn-mail-reject" onclick="replyChallenge(${mail.id}, 'مرفوض 🏳️')">انسحاب</button>
                    </div>
                ` : ""}
            `;
        }
        mailboxList.appendChild(card);
    });
    checkMailBadge();
}

window.replyChallenge = function(mailId, statusText) {
    let allChallenges = JSON.parse(localStorage.getItem("kingdomMailboxChallenges")) || [];
    let mail = allChallenges.find(c => c.id === mailId);
    if(mail) {
        mail.status = statusText;
        localStorage.setItem("kingdomMailboxChallenges", JSON.stringify(allChallenges));
        showKingdomAlert(`تم توثيق الرد بـ [ ${statusText} ]`);
        renderMailbox();
    }
}

function checkMailBadge() {
    const badge = document.getElementById("mail-badge");
    if(!badge) return;
    const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser")) || {};
    let allChallenges = JSON.parse(localStorage.getItem("kingdomMailboxChallenges")) || [];
    let pendingCount = allChallenges.filter(c => c.targetId === currentUser.gameId && c.status === "معلق ⏳").length;
    if(pendingCount > 0) badge.classList.remove("hidden");
    else badge.classList.add("hidden");
}

window.generateNewCode = function() {
    const roleSelect = document.getElementById("select-role").value;
    let randomCode = Math.floor(1000 + Math.random() * 9000).toString();
    if(roleSelect === "زعيم") { randomCode = "77" + Math.floor(100 + Math.random() * 900); }
    if(roleSelect === "نائب قائد") { randomCode = "55" + Math.floor(100 + Math.random() * 900); }

    let dynamicCodes = JSON.parse(localStorage.getItem("generatedKingdomCodes")) || [];
    dynamicCodes.push({ code: randomCode, role: roleSelect, status: "انتظار" });
    localStorage.setItem("generatedKingdomCodes", JSON.stringify(dynamicCodes));

    document.getElementById("new-code-val").innerText = randomCode;
    document.getElementById("new-code-role").innerText = roleSelect;
    document.getElementById("generated-code-display").classList.remove("hidden");
    renderAdminTable();
}

function renderAdminTable() {
    const tableBody = document.getElementById("admin-members-table");
    if(!tableBody) return;
    let kingdomRoster = JSON.parse(localStorage.getItem("kingdomActiveRoster")) || [];
    const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser")) || {};

    tableBody.innerHTML = "";
    kingdomRoster.forEach(member => {
        if(member.role === "القائد الأعلى" && currentUser.role !== "القائد الأعلى") return;
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><b>${member.name}</b></td><td>${member.gameId}</td><td><span style="color:var(--gold)">${member.role}</span></td>
            <td>
                ${member.gameId !== currentUser.gameId ? `
                    <button class="btn-kick-royal" onclick="kickMember('${member.gameId}', '${member.code}')">طرد ❌</button>
                    ${(member.role === "زعيم" || member.role === "نائب قائد") ? `<button class="btn-demote-royal" onclick="demoteMember('${member.gameId}')">تجريد 📉</button>` : ""}
                ` : "<small style='color:var(--text-gray)'>أنت في العرش</small>"}
            </td>
        `;
        tableBody.appendChild(row);
    });
}

window.kickMember = function(gameId, memberCode) {
    const currentUser = JSON.parse(localStorage.getItem("currentKingdomUser")) || {};
    let kingdomRoster = JSON.parse(localStorage.getItem("kingdomActiveRoster")) || [];
    let memberToKick = kingdomRoster.find(m => m.gameId === gameId);

    if(!memberToKick) return;
    if(currentUser.role === "نائب قائد" && (memberToKick.role === "زعيم" || memberToKick.role === "نائب قائد" || memberToKick.role === "القائد الأعلى")) {
        showKingdomAlert("❌ فشل الإجراء: لا تملك رتبة إمبراطورية لتطهير رتبة موازية أو أعلى!", true); return;
    }
    if(currentUser.role === "زعيم" && (memberToKick.role === "زعيم" || memberToKick.role === "القائد الأعلى")) {
        showKingdomAlert("❌ فشل الإجراء: لا يمكن تجريد زعيم آخر موازٍ لك أو القائد الأعلى!", true); return;
    }

    let reason = `تطهير ساحة العرش: تم نفي المقاتل [ ${memberToKick.name} ] صاحب الآي دي [ ${memberToKick.gameId} ] وإلغاء صلاحية كوده وطرده من المملكة نهائياً!`;
    kingdomRoster = kingdomRoster.filter(m => m.gameId !== gameId);
    localStorage.setItem("kingdomActiveRoster", JSON.stringify(kingdomRoster));

    let dynamicCodes = JSON.parse(localStorage.getItem("generatedKingdomCodes")) || [];
    dynamicCodes = dynamicCodes.filter(c => c.code !== memberCode);
    localStorage.setItem("generatedKingdomCodes", JSON.stringify(dynamicCodes));

    let allChallenges = JSON.parse(localStorage.getItem("kingdomMailboxChallenges")) || [];
    allChallenges.push({ id: Date.now(), targetId: "ALL_MEMBERS", comment: reason, type: "system_alert" });
    localStorage.setItem("kingdomMailboxChallenges", JSON.stringify(allChallenges));

    showKingdomAlert("❌ تم نفي المقاتل وبث البلاغ الصارم بالبريد العام الحصين.");
    renderAdminTable();
    renderRoster();
}

window.demoteMember = function(gameId) {
    let kingdomRoster = JSON.parse(localStorage.getItem("kingdomActiveRoster")) || [];
    let member = kingdomRoster.find(m => m.gameId === gameId);
    if(!member) return;

    let oldRole = member.role;
    member.role = "عضو"; 
    localStorage.setItem("kingdomActiveRoster", JSON.stringify(kingdomRoster));

    let alertText = `تجريد رتب عسكرية: تم سحب رتبة القيادة [ ${oldRole} ] من المحارب [ ${member.name} ] وتنزيل رتبته القتالية إلى [ عضو مقاتل ] لمخالفته المرسوم الملكي الحاكم.`;
    let allChallenges = JSON.parse(localStorage.getItem("kingdomMailboxChallenges")) || [];
    allChallenges.push({ id: Date.now(), targetId: "ALL_MEMBERS", comment: alertText, type: "system_alert" });
    localStorage.setItem("kingdomMailboxChallenges", JSON.stringify(allChallenges));

    showKingdomAlert(`📉 تم تنزيل الرتبة القيادية إلى مقاتل عادي وبث سجل العقوبة.`);
    renderAdminTable();
    renderRoster();
}