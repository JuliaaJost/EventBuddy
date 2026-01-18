class Model extends EventTarget {
    constructor() {
        super();

        //aktuell ausgewähltes Event (für Detailansicht)
        this.selectedEvent = null;

        //Filterzustand (für Liste)
        this.filters = { status: "all", participantId: "all", tagId: "all" };
    }

    setSelectedEventById(id) {
        this.selectedEvent = this.events.find(e => String(e.id) === String(id)) || null;
        this.dispatchEvent(new Event("change"));
    }

    setFilters(detail) {
        this.filters.status = detail.status;
        this.filters.participantId = detail.participantId;
        this.filters.tagId = detail.tagId;
        this.dispatchEvent(new Event("change"));
    }

    //Filter
    getFilteredEvents() {
        const status = this.filters.status;
        const participantId = this.filters.participantId;
        const tagId = this.filters.tagId;

        return this.events.filter(ev => {
            // Status
            if (status !== "all" && ev.status !== status) return false;

            // Tag
            if (tagId !== "all") {
                const hasTag = (ev.tagIds || []).some(t => String(t) === String(tagId));
                if (!hasTag) return false;
            }

            // Teilnehmer
            if (participantId !== "all") {
                const hasParticipant = (ev.participantIds || []).some(p => String(p) === String(participantId));
                if (!hasParticipant) return false;
            }

            return true;
        });
    }
}

export const model = new Model();
