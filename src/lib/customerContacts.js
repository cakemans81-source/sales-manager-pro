const normalizeText = value => String(value ?? '').trim().toLowerCase();
const normalizePhone = value => String(value ?? '').replace(/\D/g, '');

export function getContactsWithName(contacts, name) {
    const normalizedName = normalizeText(name);
    return normalizedName ? contacts.filter(contact => normalizeText(contact.name) === normalizedName) : [];
}

export function getProjectContactSlots(project, contact, contacts) {
    const name = normalizeText(contact.name);
    if (!name) return [];

    const slots = [
        { field: 'customerContact', phone: project.customerPhone },
        { field: 'customerContact2', phone: project.customerPhone2 }
    ].filter(({ field }) => normalizeText(project[field]) === name);
    if (slots.length === 0) return [];

    const candidates = getContactsWithName(contacts, contact.name);
    const customer = normalizeText(project.customer);
    const customerMatches = customer
        ? candidates.filter(candidate => normalizeText(candidate.customer) === customer)
        : [];

    return slots.filter(slot => {
        const projectPhone = normalizePhone(slot.phone);
        const isPrimary = slot.field === 'customerContact';
        if (projectPhone) {
            const eligibleContacts = isPrimary ? customerMatches : candidates;
            const phoneMatches = eligibleContacts.filter(candidate => normalizePhone(candidate.phone) === projectPhone);
            return phoneMatches.length === 1 && phoneMatches[0].id === contact.id;
        }
        // 부담당자는 프로젝트와 다른 고객사에서 선택할 수 있다.
        if (!isPrimary && candidates.length > 1) return false;
        return customerMatches.length === 1 && customerMatches[0].id === contact.id;
    }).map(({ field }) => field);
}
