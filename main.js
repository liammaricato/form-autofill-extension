console.log('Loading NoPing Autofill Extension...')

let registrationForm = document.querySelector('div.gtm-sign-up form')

let emailCounter = parseInt(localStorage.getItem('autofillCounter') || 0)
let email = localStorage.getItem('autofillEmail')
let showBubbleContent = false

let bubbleEl = document.getElementById('autofill-bubble')
let bubbleIconEl = document.getElementById('autofill-bubble-icon')
let expandBtn = document.getElementById('autofill-bubble-expand-btn')
let bubbleContentEl = document.getElementById('autofill-bubble-content')
let counterInput = document.getElementById('autofill-bubble-counter-input')
let emailInput = document.getElementById('autofill-bubble-email-input')

if (!registrationForm) {
    console.log('No registration form found. Exiting...')
} else {
    console.log('Registration form found. Loading extension...')
    injectBubbleEl()
}

function injectBubbleEl() {
    if (bubbleEl) return

    const injectBubbleEl = document.createElement('div')
    injectBubbleEl.id = 'autofill-bubble'
    injectBubbleEl.innerHTML = `
        <div id="autofill-bubble-icon" class="bubble-btn">⚡️</div>
        <div id="autofill-bubble-content">
            <div id="autofill-bubble-content-row">
                <label for="autofill-bubble-counter-input">Counter:</label>
                <input type="number" id="autofill-bubble-counter-input">
            </div>
            <div id="autofill-bubble-content-row">
                <label for="autofill-bubble-email-input">Email:</label>
                <p>Use {counter} to add counter markup</p>
                <input type="text" id="autofill-bubble-email-input">
            </div>
        </div>
        <div id="autofill-bubble-expand-btn" class="bubble-btn">
            <img src="${chrome.runtime.getURL('arrow.svg')}" alt="expand" class="arrow-icon">
        </div>
    `
    
    document.body.appendChild(injectBubbleEl)
    
    bubbleEl = document.getElementById('autofill-bubble')
    bubbleIconEl = document.getElementById('autofill-bubble-icon')
    expandBtn = document.getElementById('autofill-bubble-expand-btn')
    bubbleContentEl = document.getElementById('autofill-bubble-content')
    counterInput = document.getElementById('autofill-bubble-counter-input')
    emailInput = document.getElementById('autofill-bubble-email-input')
    
    bubbleIconEl.addEventListener('click', triggerAutofill)
    expandBtn.addEventListener('click', () => bubbleEl.classList.toggle('open'))
    
    counterInput.value = emailCounter
    counterInput.addEventListener('change', updateCounter)
    emailInput.value = email
    emailInput.addEventListener('change', updateEmail)
}

function triggerAutofill() {
    registrationForm = document.querySelector('div.gtm-sign-up form')

    if (!registrationForm) {
        return console.log('No registration form found! Aborting autofill!')
    }

    const formNameInput = registrationForm.querySelector('input[name="name"]')
    const formEmailInput = registrationForm.querySelector('input[name="email"]')
    const formEmailRepeatInput = registrationForm.querySelector('input[name="emailRepeat"]')
    const formPassInput = registrationForm.querySelector('input[name="password"]')
    const formPassRepeatInput = registrationForm.querySelector('input[name="passwordRepeat"]')

    const email = parsedEmail()
    const name = 'Isabella Salles'
    const password = 'testetesteteste'

    // Helper function to set value and trigger events
    function setValueAndTriggerEvents(input, value) {
        input.value = value
        // Trigger input event (fires when user types)
        input.dispatchEvent(new Event('input', { bubbles: true }))
        // Trigger change event (fires when input loses focus after change)
        input.dispatchEvent(new Event('change', { bubbles: true }))
        // Trigger blur event (fires when input loses focus)
        input.dispatchEvent(new Event('blur', { bubbles: true }))
    }

    setValueAndTriggerEvents(formNameInput, name)
    setValueAndTriggerEvents(formEmailInput, email)
    setValueAndTriggerEvents(formEmailRepeatInput, email)
    setValueAndTriggerEvents(formPassInput, password)
    setValueAndTriggerEvents(formPassRepeatInput, password)

    // registrationForm.submit() // Or registerButton.click()

    iterateCounter()
}

function parsedEmail() {
    return email.replace('{counter}', emailCounter)
}

function updateCounter() {
    emailCounter = counterInput.value
    localStorage.setItem('autofillCounter', emailCounter)
}

function iterateCounter() {
    emailCounter++
    counterInput.value = emailCounter
    localStorage.setItem('autofillCounter', emailCounter)
}

function updateEmail() {
    email = emailInput.value
    localStorage.setItem('autofillEmail', email)
}

const observer = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
                if (node.querySelector('div.gtm-sign-up form') && !bubbleEl) {
                    console.log('Registration form found! Initializing extension features...')
                    registrationForm = node.querySelector('div.gtm-sign-up form')
                    injectBubbleEl()
                }
            }
        })
    })
})

observer.observe(document.body, {
    childList: true,
    subtree: true
})