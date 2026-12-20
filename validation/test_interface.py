"""Vérification réelle de React/Apollo et du service Spring GraphQL (base H2 fraîche)."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "captures"
OUT.mkdir(exist_ok=True)

def snapshot(page, name):
    page.wait_for_timeout(350)
    page.screenshot(path=str(OUT / name), full_page=True)
    print("Capture:", name, flush=True)

with sync_playwright() as playwright:
    options = {"headless": True}
    executable = os.environ.get("CHROMIUM_EXECUTABLE")
    if executable:
        options["executable_path"] = executable
        options["args"] = [
            "--no-sandbox", "--disable-dev-shm-usage", "--no-zygote", "--single-process",
            "--in-process-gpu", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist",
            "--enable-features=NetworkServiceInProcess2,SharedArrayBuffer",
            "--disable-features=AudioServiceOutOfProcess,IsolateOrigins,site-per-process",
            "--disable-setuid-sandbox", "--disable-site-isolation-trials", "--disable-gpu-sandbox"
        ]
    browser = playwright.chromium.launch(**options)
    page = browser.new_page(viewport={"width": 1440, "height": 1300}, device_scale_factor=1, locale="fr-FR", timezone_id="UTC")
    page_errors = []
    operations = []
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    def response_log(response):
        if response.url.endswith("/graphql") and response.request.method == "POST":
            try:
                payload = response.request.post_data_json
                body = response.json()
                operations.append((payload.get("operationName"), response.status, body.get("errors")))
            except Exception:
                pass
    page.on("response", response_log)
    page.goto(os.environ.get("FRONTEND_URL", "http://localhost:3000"), wait_until="networkidle", timeout=90000)
    expect(page.get_by_text("API GraphQL connectée")).to_be_visible(timeout=30000)
    accounts = page.get_by_role("region", name="Liste des comptes")
    create = page.get_by_role("region", name="Nouveau compte")
    tx = page.get_by_role("region", name="Nouvelle transaction")
    history = page.get_by_role("region", name="Historique des transactions")
    expect(accounts.locator("tbody tr")).to_have_count(2)
    expect(history.get_by_text("Aucune transaction enregistrée.")).to_be_visible()
    snapshot(page, "01-react-tableau-de-bord.png")
    create.get_by_label("Solde initial (€)").fill("1500")
    create.get_by_label("Type de compte").select_option("EPARGNE")
    create.get_by_label("Date de création").fill("2024-11-18")
    create.get_by_role("button", name="Créer le compte").click()
    expect(create.get_by_role("status")).to_contain_text("Compte n°3 créé", timeout=15000)
    expect(accounts.locator("tbody tr")).to_have_count(3)
    snapshot(page, "02-react-creation-compte.png")
    tx.get_by_label("Compte concerné").select_option("1")
    tx.get_by_label("Type de transaction").select_option("DEPOT")
    tx.get_by_label("Montant (€)").fill("500")
    tx.get_by_label("Date de transaction").fill("2024-11-18")
    tx.get_by_role("button", name="Enregistrer la transaction").click()
    expect(tx.get_by_role("status")).to_contain_text("Dépôt de", timeout=15000)
    expect(history.locator("tbody tr")).to_have_count(1)
    expect(accounts.get_by_role("row").filter(has_text="Compte n°1")).to_contain_text(re.compile(r"2\s?000,00\s?€"))
    snapshot(page, "03-react-depot.png")
    tx.get_by_label("Type de transaction").select_option("RETRAIT")
    tx.get_by_label("Montant (€)").fill("200")
    tx.get_by_label("Date de transaction").fill("2024-11-19")
    tx.get_by_role("button", name="Enregistrer la transaction").click()
    expect(tx.get_by_role("status")).to_contain_text("Retrait de", timeout=15000)
    expect(history.locator("tbody tr")).to_have_count(2)
    expect(accounts.get_by_role("row").filter(has_text="Compte n°1")).to_contain_text(re.compile(r"1\s?800,00\s?€"))
    snapshot(page, "04-react-retrait-historique.png")
    accounts.get_by_role("button", name="Détails du compte 1").click()
    dialog = page.get_by_role("dialog")
    expect(dialog).to_be_visible()
    expect(dialog.get_by_text("Solde actuel")).to_be_visible()
    expect(dialog.locator("tbody tr")).to_have_count(2)
    snapshot(page, "05-react-details-compte.png")
    dialog.get_by_role("button", name="Fermer").click()
    accounts.get_by_label("Filtrer par type de compte").select_option("EPARGNE")
    expect(accounts.locator("tbody tr")).to_have_count(2)
    history.get_by_label("Filtrer les transactions par compte").select_option("1")
    expect(history.locator("tbody tr")).to_have_count(2)
    snapshot(page, "06-react-filtres.png")
    accounts.get_by_label("Filtrer par type de compte").select_option("ALL")
    tx.get_by_label("Montant (€)").fill("99999")
    tx.get_by_role("button", name="Enregistrer la transaction").click()
    expect(tx.get_by_role("alert")).to_contain_text("Solde insuffisant", timeout=15000)
    expect(accounts.get_by_role("row").filter(has_text="Compte n°1")).to_contain_text(re.compile(r"1\s?800,00\s?€"))
    expect(history.locator("tbody tr")).to_have_count(2)
    snapshot(page, "07-react-erreur-solde-insuffisant.png")
    accounts.get_by_role("button", name="Supprimer le compte 3").click()
    accounts.get_by_role("button", name="Confirmer la suppression").click()
    expect(accounts.get_by_role("status")).to_contain_text("Compte n°3 supprimé", timeout=15000)
    expect(accounts.locator("tbody tr")).to_have_count(2)
    snapshot(page, "08-react-suppression-compte.png")
    assert not page_errors, page_errors
    success_names = {name for name, status, errors in operations if status == 200 and not errors}
    required = {"GetAllComptes", "GetTotalSolde", "GetAllTransactions", "GetTransactionStats",
                "SaveCompte", "GetCompteById", "GetCompteTransactions", "GetCompteByType",
                "AddTransaction", "DeleteCompte"}
    assert required.issubset(success_names), (required - success_names, operations)
    assert any(name == "AddTransaction" and errors for name, status, errors in operations)
    print("VALIDATION OK : opérations GraphQL réelles :", sorted(success_names), flush=True)
    print("Requêtes GraphQL observées :", len(operations), flush=True)
    browser.close()
