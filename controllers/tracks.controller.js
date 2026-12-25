const service = require('../services/tracks.service');

async function list(req, res) {
    const tracks = await service.listTracks(req.query);

    if (req.baseUrl.startsWith('/api')) {
        return res.json(tracks);
    }

    res.render('tracks/list', {
        tracks,
        filters: req.query
    });
}

function show(req, res) {
    const track = req.track;

    if (req.baseUrl.startsWith('/api')) {
        return res.json(track);
    }

    res.render('tracks/show', {
        track,
        msg: req.query.msg
    });
}

function newForm(req, res) {
    res.render('tracks/form', {
        track: {},
        errors: {},
        mode: 'create'
    });
}

function editForm(req, res) {
    res.render('tracks/form', {
        track: req.track,
        errors: {},
        mode: 'edit'
    });
}

async function create(req, res) {
    const track = await service.createTrack(req.body);
    res.redirect(303, `/tracks/${track.id}?msg=created`);
}

async function update(req, res) {
    const id = req.params.id;
    const data = req.body;
    await service.updateTrack(id, data);
    res.redirect(303, `/tracks/${id}?msg=updated`);
}

async function remove(req, res) {
    const id = req.params.id;
    await service.deleteTrack(id);
    res.redirect(303, `/tracks?msg=deleted`);
}

module.exports = {
    list,
    show,
    newForm,
    editForm,
    create,
    update,
    remove
};