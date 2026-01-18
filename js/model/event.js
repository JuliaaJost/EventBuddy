export class EventItem {
    constructor({ id, title, datetime, location, description, status, tagIds = [], participantIds = [] }) {
        this.id = id;
        this.title = title;
        this.datetime = datetime;           // ISO String "YYYY-MM-DDTHH:MM"
        this.location = location;
        this.description = description;
        this.status = status;               // "planned" | "completed"
        this.tagIds = tagIds;               // [1,2,3]
        this.participantIds = participantIds;
    }
}
