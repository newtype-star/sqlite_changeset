// Each branch records a real Session. Neither branch records a change in
// the spelling of an existing key. The replacement appears only in D(L,M).
const ddl = `
  CREATE TABLE notes(
    id INTEGER PRIMARY KEY,
    title TEXT COLLATE NOCASE NOT NULL,
    priority INTEGER,
    cover BLOB
  );
  CREATE TABLE labels(
    label TEXT COLLATE NOCASE NOT NULL,
    id INTEGER NOT NULL,
    weight NOT NULL,
    PRIMARY KEY(id,label)
  ) WITHOUT ROWID;
`

export const baseline = ddl + `
  INSERT INTO notes VALUES
    (7,'Draft',1,x'00ff'),
    (12,'Archive',3,NULL),
    (9007199254740993,CAST(x'61ff0062' AS TEXT),NULL,x'');
  INSERT INTO labels VALUES ('home',7,1.5),('pin',7,-0.0),('rating',7,2.0);
`

export const local = `
  UPDATE notes SET title='Field guide', priority=2, cover=x'1111' WHERE id=7;
  INSERT INTO notes VALUES (18,'Sketch',1,NULL);
  UPDATE labels SET weight=2.5 WHERE label='home';
  UPDATE labels SET weight=3.0 WHERE label='rating';
  INSERT INTO labels VALUES ('work',7,3.5);
`

export const remote = `
  UPDATE notes SET title='Atlas', cover=x'4c45' WHERE id=7;
  DELETE FROM notes WHERE id=12;
  UPDATE labels SET weight=4.0 WHERE label='rating';
  INSERT INTO labels VALUES ('WORK',7,7.5),('side',7,1.25);
`

// Independent SQL expectation. In particular the title and cover come from
// opposite branches, the priority survives, and rating stays at the baseline.
export const expected = ddl + `
  INSERT INTO notes VALUES
    (7,'Field guide',2,x'4c45'),
    (18,'Sketch',1,NULL),
    (9007199254740993,CAST(x'61ff0062' AS TEXT),NULL,x'');
  INSERT INTO labels VALUES
    ('home',7,2.5),('pin',7,-0.0),('rating',7,2.0),('WORK',7,7.5),('side',7,1.25);
`
