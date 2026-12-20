(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const loginPanel = $("login-panel"), dashboard = $("dashboard"), tokenInput = $("token");
  let token = sessionStorage.getItem("citeanvil_admin_token") || "";
  const headers = () => ({ "Authorization": `Bearer ${token}`, "Content-Type": "application/json" });
  const safe = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function load() {
    const response = await fetch("/api/admin/leads", { headers: headers(), cache: "no-store" });
    if (response.status === 401) throw new Error("Access token rejected.");
    if (!response.ok) throw new Error("Could not load leads. Check the database and backend configuration.");
    const data = await response.json(), leads = data.leads || [];
    $("total").textContent = leads.length;
    $("new").textContent = leads.filter(x => x.status === "new").length;
    $("won").textContent = leads.filter(x => x.status === "won").length;
    $("leads").innerHTML = leads.length ? leads.map(lead => `
      <article class="lead" data-id="${safe(lead.id)}">
        <h3>${safe(lead.fullName)} <span class="muted">· ${safe(lead.createdAt)}</span></h3>
        <p><a href="mailto:${safe(lead.workEmail)}">${safe(lead.workEmail)}</a> · <a href="${safe(lead.websiteUrl)}" target="_blank" rel="noopener noreferrer">${safe(lead.websiteUrl)}</a></p>
        <p><b>Service:</b> ${safe(lead.package)} · <b>Markets:</b> ${safe(lead.primaryMarket || "Not specified")}</p>
        <p><b>Project details:</b> ${safe(lead.projectNotes).replace(/\n/g,"<br>")}</p>
        <p class="muted">Notification: ${safe(lead.notificationStatus)}</p>
        <div class="lead-controls">
          <select class="status" aria-label="Lead status">
            ${["new","contacted","qualified","proposal","won","lost"].map(s=>`<option value="${s}" ${lead.status===s?"selected":""}>${s[0].toUpperCase()+s.slice(1)}</option>`).join("")}
          </select>
          <textarea class="notes" rows="2" maxlength="4000" aria-label="Internal follow-up notes" placeholder="Internal notes">${safe(lead.notes)}</textarea>
          <button class="save">Save update</button>
        </div>
      </article>`).join("") : '<p class="muted">No enquiries have arrived yet.</p>';
    $("leads").querySelectorAll(".save").forEach(button => button.addEventListener("click", async () => {
      const card = button.closest(".lead"); button.disabled = true;
      try {
        const response = await fetch("/api/admin/lead", { method:"PATCH", headers:headers(), body:JSON.stringify({
          id:card.dataset.id, status:card.querySelector(".status").value, notes:card.querySelector(".notes").value
        })});
        if (!response.ok) throw new Error("Update failed.");
        $("message").textContent = "Lead updated.";
      } catch (error) { $("message").textContent = error.message; }
      finally { button.disabled = false; }
    }));
  }
  async function signIn(candidate) {
    token = candidate;
    try { await load(); sessionStorage.setItem("citeanvil_admin_token", token); loginPanel.classList.add("hidden"); dashboard.classList.remove("hidden"); $("logout").classList.remove("hidden"); $("message").textContent = ""; }
    catch (error) { token = ""; $("login-message").textContent = error.message; }
  }
  $("login").addEventListener("click", () => signIn(tokenInput.value));
  $("refresh").addEventListener("click", () => load().catch(e => $("message").textContent = e.message));
  $("logout").addEventListener("click", () => { token=""; sessionStorage.removeItem("citeanvil_admin_token"); dashboard.classList.add("hidden"); loginPanel.classList.remove("hidden"); $("logout").classList.add("hidden"); tokenInput.value=""; });
  if (token) signIn(token);
})();
