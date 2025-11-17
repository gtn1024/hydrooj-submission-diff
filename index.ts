import { Context, Handler, ObjectId, param, PERM, RecordDoc, RecordModel, RecordNotFoundError, Types } from 'hydrooj';

class RecordDiffHandler extends Handler {
    rdoc: RecordDoc;

    @param('rid', Types.ObjectId)
    async prepare(domainId: string, rid: ObjectId) {
        this.rdoc = await RecordModel.get(domainId, rid);
        if (!this.rdoc) throw new RecordNotFoundError(rid);
        if (this.rdoc.uid !== this.user._id) this.checkPerm(PERM.PERM_VIEW_RECORD);
    }

    async get() {
        const q: Record<string, any> = {
            _id: {
                $lt: this.rdoc._id,
            },
            uid: this.rdoc.uid,
            pid: this.rdoc.pid,
            contest: this.rdoc.contest || { $exists: false },
        };
        const [prev] = await RecordModel.getMulti(this.rdoc.domainId, q).limit(1).toArray();

        this.response.body = {
            previous: prev ? prev.code : null,
            current: this.rdoc.code,
        };
    }
}

export const name = '@gtn1024/hydrooj-submission-diff';
export function apply(ctx: Context) {
    ctx.Route('record_diff', '/record/:rid/diff', RecordDiffHandler);
}
