function Ship(canvas,select){
    const T=THREE,space=new T.Scene()
    const cam=new T.PerspectiveCamera(36,1,.05,480)
    const gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})
    gl.setPixelRatio(Math.min(2,devicePixelRatio))
    space.background=new T.Color(0x040a18)
    space.add(new T.HemisphereLight(0xd8eaff,0x5977b8,1.17))
    function sun(c,x,y,z,n){
        const light=new T.DirectionalLight(c,n)
        light.position.set(x,y,z)
        space.add(light)
    }
    sun(0xffedd7,-4,9,5,3.8)
    sun(0x70bfff,2,2,-6,5.1)
    const stars=[]
    for(let i=0;i<6400;i++){
        const a=i*2.39996,y=i/3200-1
        const r=Math.sqrt(1-y*y)
        stars.push(r*Math.cos(a)*144,y*144,r*Math.sin(a)*144)
    }
    const sky=new T.BufferGeometry()
    sky.setAttribute('position',new T.Float32BufferAttribute(stars,3))
    const lit=c=>new T.MeshBasicMaterial({color:c})
    const paint=c=>new T.MeshStandardMaterial({color:c,metalness:.31,roughness:.48})
    const hull=paint(0xe4e9f4),steel=paint(0x38465e),core=paint(0x111f36)
    const gold=paint(0xffa354),ice=lit(0x76ecff)
    const dots=new T.PointsMaterial({color:0xbce0ff,size:1.55,sizeAttenuation:false})
    space.add(new T.Points(sky,dots))
    const pi=Math.PI,tau=2*pi
    function add(parent,shape,mat,x=0,y=0,z=0){
        const mesh=shape?new T.Mesh(shape,mat):new T.Group()
        mesh.position.set(x,y,z)
        parent.add(mesh)
        return mesh
    }
    function box(root,mat,x,y,z,w,h,d){
        return add(root,new T.BoxGeometry(w,h,d),mat,x,y,z)
    }
    function tube(root,mat,x,r,t,w){
        const part=add(root,new T.CylinderGeometry(r,t,w,48),mat,x)
        part.rotation.z=-pi/2
        return part
    }
    const ship=add(space)
    tube(ship,steel,0,.79,.79,15.2)
    tube(ship,hull,6.1,1.2,1.23,1.92)
    tube(ship,steel,7.63,.37,1.2,1.17)
    tube(ship,gold,7.1,1.29,1.29,.19)
    tube(ship,hull,8.35,.1,.38,.32)
    for(let i=0;i<8;i++){
        const line=add(ship)
        line.rotation.x=i*tau/8
        box(line,i%2?gold:hull,0,.83,0,13,.095,.135)
    }
    const pipe=box(ship,ice,0,.07,.948,10,.13,.09)
    tube(ship,steel,-6.8,1.16,1.62,2.1)
    for(let i=0;i<6;i++){
        tube(ship,hull,-6-.235*i,1.43,1.43,.094)
        const bell=add(ship)
        bell.rotation.x=i*tau/6
        const motor=add(bell,null,null,0,1.01)
        tube(motor,core,-8.19,.33,.54,1.1)
        tube(motor,ice,-8.76,.417,.422,.1)
    }
    for(const side of [-1,1]){
        const arm=add(ship)
        arm.rotation.x=side<0?pi+.15:.15
        box(arm,hull,-6.69,3.5,0,.23,5.1,.2)
        for(let i=0;i<8;i++)box(arm,steel,-6.69,2+i*.55,0,1.72,.51,.126)
    }
    const colors=[0xffb05a,0x54f1d0,0x96a6ff]
    const rings=colors.map((c,id)=>{
        const root=add(ship,null,null,4.35-id*4.35)
        tube(root,hull,0,1.26,1.26,1.5)
        const strip=lit(c)
        const rail=new T.TorusGeometry(4.01,.36,10,80)
        add(root,rail,steel).rotation.y=pi/2
        for(const x of [-.778,.778]){
            const rim=new T.TorusGeometry(4.06,.054,8,90)
            add(root,rim,strip,x).rotation.y=pi/2
        }
        const cabins=new T.InstancedMesh(new T.BoxGeometry(.173,.054,.127),
            lit(0xffffff),160)
        root.add(cabins)
        for(let i=0;i<20;i++){
            const arc=add(root)
            arc.rotation.x=i*tau/20
            if(i%4===0){
                box(arc,steel,0,2.48,0,.54,3.03,.47)
                box(arc,hull,0,2.55,0,.32,2.9,.55)
            }
            box(arc,i%5? hull:gold,0,4.038,0,1.49,.78,1.16)
            box(arc,core,0,4.431,0,1.34,.073,.77)
            box(arc,steel,0,3.631,0,1.23,.12,.87)
            arc.updateMatrixWorld(true)
            for(let j=0;j<8;j++){
                const m=new T.Matrix4()
                m.makeTranslation((j%4-1.5)*.298,4.492,j<4?-.179:.179)
                cabins.setMatrixAt(i*8+j,m.premultiply(arc.matrix))
            }
        }
        return {root,strip,cabins}
    })
    const sphere=new T.SphereGeometry(1,96,64)
    const sea=paint(0x2d98c6)
    const planet=add(space,sphere,sea)
    const p=sphere.attributes.position,land=[]
    for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
        const h=Math.sin(x*11+y*5)+Math.cos(z*17+x*4)+Math.sin(y*18-z*6)
        const c=new T.Color(Math.abs(y)>.85?0xffffff:h>1?0x63c994:h>0?0x338ec9:0x163984)
        land.push(c.r,c.g,c.b)
    }
    sea.color.set(0xffffff)
    sea.vertexColors=true
    sphere.setAttribute('color',new T.Float32BufferAttribute(land,3))
    let year=0,focus=1,angle='ship'
    function set(frame,link,id){
        year=frame.year
        focus=id
        pipe.visible=link&&year>=420
        planet.position.set(24,4.7,-13)
        planet.visible=year>850
        planet.scale.setScalar(.32+12.6*((year-850)/150)**3)
        for(const [j,r] of frame.rings.entries()){
            const {strip,cabins}=rings[j]
            strip.color.set(r.served<1?0xff443f:colors[j])
            for(let k=0;k<160;k++){
                cabins.setColorAt(k,new T.Color(k<r.count?colors[j]:0x13233a))
            }
            cabins.instanceColor.needsUpdate=true
        }
    }
    let pose
    function view(name){
        angle=name
        pose={
            ship:[-.641,.348,26],
            drive:[-1.31,.134,24],
            deck:[-.235,.225,8.6],
            arrival:[-.49,.12,32]
        }[angle].slice()
    }
    view('ship')
    function draw(ms){
        const w=canvas.clientWidth,h=canvas.clientHeight
        if(!w||!h)return
        const d=gl.getPixelRatio()
        if(Math.abs(w*d-canvas.width)>1||Math.abs(h*d-canvas.height)>1)
            gl.setSize(w,h,false)
        cam.aspect=w/h
        cam.updateProjectionMatrix()
        const [a,b,r]=pose
        const dist=r*Math.max(1,1.44/cam.aspect)
        const deck=angle==='deck'
        const x=deck?rings[focus].root.position.x:angle==='arrival'?3:0
        const z=deck?3.71:0
        cam.position.set(x+dist*Math.cos(b)*Math.sin(a),dist*Math.sin(b),
            z+dist*Math.cos(a)*Math.cos(b))
        cam.lookAt(x,0,z)
        rings.forEach(({root},i)=>{
            root.rotation.x=(i===1?-1:1)*ms*.000089+i*.4
        })
        planet.rotation.y=ms*.000019
        gl.render(space,cam)
    }
    let drag
    canvas.onpointerdown=e=>{
        canvas.setPointerCapture(e.pointerId)
        drag={x:e.clientX,y:e.clientY,a:pose[0],b:pose[1]}
    }
    canvas.onpointermove=e=>{
        if(!drag)return
        const x=e.clientX-drag.x,y=e.clientY-drag.y
        if(Math.hypot(x,y)>4)drag.moved=true
        if(!drag.moved)return
        pose[0]=drag.a+x*.006
        pose[1]=Math.max(-1.43,Math.min(1.43,drag.b+y*.005))
    }
    canvas.onwheel=e=>{
        e.preventDefault()
        pose[2]=Math.max(4,Math.min(56,pose[2]*Math.exp(e.deltaY*.001)))
    }
    canvas.onpointercancel=()=>drag=null
    canvas.onpointerup=e=>{
        const moved=drag?.moved
        drag=null
        if(moved)return
        const ray=new T.Raycaster()
        const x=e.offsetX/canvas.clientWidth,y=e.offsetY/canvas.clientHeight
        ray.setFromCamera({x:2*x-1,y:1-2*y},cam)
        const match=ray.intersectObjects(rings.map(r=>r.root),true)[0]
        if(!match)return
        let obj=match.object
        while(obj.parent!==ship)obj=obj.parent
        select(rings.findIndex(r=>r.root===obj))
    }
    return {set,draw,view}
}
